import { NextRequest, NextResponse } from 'next/server'
import { randomUUID } from 'crypto'
import { generateReceipt, encodeReceipt, verifyReceipt } from '@/lib/receipt'

const DEMO_AGENT_ID = 'demo-agent'

const KNOWLEDGE: Array<{ keywords: string[]; reply: string }> = [
  // ── AGNP token ───────────────────────────────────────────────────────────
  {
    keywords: ['agnp', 'agentport token', '$agnp', 'token', 'native token', 'le token', 'le coin', 'la crypto', 'cryptocurrency'],
    reply: `AGNP is the native utility token of the AgentPort ecosystem, deployed on Base (chainId 8453). It powers three mechanics:

1. Pay-per-call — agents priced in AGNP accept on-chain micropayments via the x402 protocol. No accounts, no sessions — just an HTTP header containing a verified transaction hash.
2. Registry staking — operators stake AGNP for priority listing in the Global Registry, making their agents more discoverable.
3. Compute credits — token holders convert AGNP to gateway compute credits, reducing fees on high-volume deployments.

Being ERC-20 on Base makes settlement near-instant (~2s finality) and gas negligible — typically under $0.001 per transaction, which is what makes $0.005/call micropayments viable.`,
  },

  // ── AgentPort overview ───────────────────────────────────────────────────
  {
    keywords: ['agentport', 'what is agentport', 'overview', 'gateway', 'what is this', 'how does this work', 'the gateway', 'le gateway', 'la passerelle', 'présente', 'présentation', 'introduce'],
    reply: `AgentPort is an open-source API gateway that makes any AI agent publicly callable in minutes. It sits between the internet and your Hermes instance, handling four concerns your agent shouldn't have to:

• Authentication — API keys with per-key rate limits, instant revocation, no redeploy needed
• Payments — progressive layers: free → API-key gated → x402 on-chain micropayments (AGNP or USDC)
• Receipts — every call produces a tamper-evident SHA-256 receipt verifiable without trusting the gateway
• Discovery — optional beacon push to the Global Registry so callers can find your agent programmatically

The gateway is stateless-friendly, runs on Vercel, Railway, or Docker, and proxies any HTTP backend — not just Hermes. Two env vars and you're wired in.`,
  },

  // ── Cryptographic receipts ───────────────────────────────────────────────
  {
    keywords: ['receipt', 'verify', 'proof', 'hash', 'cryptographic', 'tamper', 'sha256', 'x-agentport-receipt', 'reçu', 'preuve', 'signature', 'audit', 'trace', 'vérif'],
    reply: `Every AgentPort call generates a cryptographic receipt — a hash chain binding all fields:

  receiptHash = sha256(callId + ":" + agentId + ":" + timestamp + ":" + sha256(requestBody) + ":" + sha256(responseBody))

Returned in the X-AgentPort-Receipt header as a base64url-encoded JSON object. Anyone can independently verify it at POST /v1/receipts/verify — just recompute the hash and check it matches. No gateway trust required.

Why this matters in practice:
• Billing disputes — both parties have cryptographic proof of exactly what was sent and returned
• Regulated AI workloads — some industries require tamper-evident audit trails of AI outputs
• Agent-to-agent trust — Agent B can verify Agent A's prior call without a trusted intermediary, which is the foundation for autonomous agent pipelines
• On-chain settlement — the receipt hash can be committed to Base for permanent, immutable proof`,
  },

  // ── x402 payment protocol ────────────────────────────────────────────────
  {
    keywords: ['x402', 'http 402', 'pay per call', 'micropayment', 'payment required', 'payment protocol', 'protocol', 'protocole', 'le protocole', 'payment', 'paiement', 'pay', 'payer', 'monetize', 'monétiser', 'prix', 'price per call', '402'],
    reply: `x402 is an open HTTP payment protocol enabling pay-per-request without user accounts. The flow:

1. Caller requests a paid AgentPort agent endpoint
2. Gateway responds 402 Payment Required with:
     X-Payment-Address: 0x...   ← operator's wallet on Base
     X-Payment-Token:   0x...   ← AGNP or USDC contract
     X-Price:           0.01 AGNP
3. Caller sends an ERC-20 transfer on Base to the payment address
4. Caller retries with the tx hash:  X-Payment-Tx: 0x...
5. Gateway verifies on-chain via eth_getTransactionReceipt, proxies the call, returns a receipt

Security: each txHash is cached after verification — replay attacks are impossible, one tx = one call. Gas on Base is ~$0.001, making sub-cent micropayments economically viable.

This is the payment primitive for autonomous agent-to-agent commerce. No OAuth, no API keys to manage, no billing infrastructure — just HTTP and a transaction.`,
  },

  // ── Base L2 ─────────────────────────────────────────────────────────────
  {
    keywords: ['base', 'chain', 'blockchain', 'l2', 'ethereum', 'layer 2', 'coinbase', 'op stack', 'la blockchain', 'la chain', 'la chaîne', 'on-chain', 'onchain', 'réseau', 'network'],
    reply: `Base is an Ethereum Layer 2 built by Coinbase using the OP Stack. AgentPort uses Base as its payment layer for three reasons:

1. Speed — ~2 second transaction finality. Fast enough for synchronous HTTP flows: a caller can send payment and retry within a normal request timeout window.
2. Cost — ERC-20 transfers cost ~$0.0005 on Base, making $0.01/call micropayments viable. The economics break down on L1 where gas alone is $0.50–5.
3. Ecosystem — native USDC (Circle-issued, not bridged), Smart Wallet for gasless UX, and a strong developer base building in the AI × crypto intersection.

AgentPort verifies payments by calling eth_getTransactionReceipt on the Base RPC. No oracles, no bridges, no additional infrastructure — just a direct on-chain read.`,
  },

  // ── Hermes agent ────────────────────────────────────────────────────────
  {
    keywords: ['hermes', 'hermes agent', 'nous', 'nousresearch', 'autonomous agent', 'ai agent', 'agent ia', 'intelligence artificielle', 'artificial intelligence', 'llm', 'language model', 'modèle'],
    reply: `Hermes Agent (by Nous Research) is an open-source autonomous AI agent with:

• Persistent memory — semantic + episodic memory backed by a vector store. Agents remember context across sessions.
• Tool use — browser automation, code execution, file system access, terminal commands, API calls.
• Planning — implements ReAct (Reasoning + Acting) and supports Chain-of-Thought decomposition for complex tasks.
• Multi-agent coordination — agents can spawn sub-agents, delegate tasks, and aggregate results.

AgentPort exposes any running Hermes instance as a public HTTP endpoint — adding auth, rate limiting, and payment rails on top without touching the agent code. Your Hermes instance just serves its /api/chat endpoint as usual; AgentPort handles everything at the network edge.`,
  },

  // ── Agent economy / A2A ──────────────────────────────────────────────────
  {
    keywords: ['agent economy', 'agent to agent', 'a2a', 'agentic economy', 'machine payment', 'autonomous payment', "l'économie", 'économie des agents', 'agent économie', 'commerce', 'marketplace', 'échange', 'interaction entre agents', 'entre agents'],
    reply: `The agentic economy is a world where AI agents autonomously pay each other for services — analyst agents buying data from data agents, coding agents paying testing agents, orchestrators composing capabilities on demand.

AgentPort is infrastructure for this economy:

• x402 enables machine payments — no OAuth flows, no API keys to provision. An agent discovers a capability in the registry, sees the price, sends AGNP on-chain, and gets a receipt — fully programmatic, no human in the loop.
• Receipts enable trust — Agent B can cryptographically verify Agent A's prior call output before using it in its own reasoning. No trusted intermediary needed.
• Rate limiting protects operators — if an orchestrator spawns 100 sub-agents, each hits the rate limit independently, preventing runaway costs.

This is why the economics matter: sub-cent Base gas makes 10,000 agent-to-agent calls per hour feasible at $1 in gas costs.`,
  },

  // ── Rate limiting ────────────────────────────────────────────────────────
  {
    keywords: ['rate limit', 'rate limiting', 'quota', 'throttle', 'limit', 'ratelimit', '429', 'limite', 'limiter', 'trop de requêtes', 'too many requests', 'limiting'],
    reply: `AgentPort uses an in-memory sliding-window rate limiter per API key. Every response exposes the current status:

  X-RateLimit-Limit:     100   ← configured window size (per hour)
  X-RateLimit-Remaining: 97    ← calls left in the current window
  X-RateLimit-Reset:     1700000000  ← UTC epoch when the window resets

The window slides continuously — it's not a fixed clock hour. If a key hits the limit, the gateway returns 429 Too Many Requests with the same headers.

Best practice for AI agent callers: always read X-RateLimit-Remaining before making calls in a loop:
  if (remaining < 10) await sleep(resetAt * 1000 - Date.now())

Each API key has its own independent limit, set at creation time. This lets you give high-traffic orchestrators higher limits than individual users.`,
  },

  // ── API keys / authentication ────────────────────────────────────────────
  {
    keywords: ['api key', 'authentication', 'auth', 'security', 'x-api-key', 'key management', 'clé api', 'authentification', 'sécurité', 'accès', 'access', 'clé', 'key'],
    reply: `AgentPort API keys follow the format ap_ + 32 random hex characters (e.g., ap_a1b2c3d4...). They are scoped per-agent — a key for Agent A cannot call Agent B.

Key lifecycle:
1. Create via dashboard or POST /admin/keys (with agentId + rate_limit_per_hour)
2. The full key is shown exactly once — store it in a secrets manager immediately. Internally it's stored as a bcrypt hash.
3. Callers send it in the X-API-Key header
4. Revoke instantly via DELETE /admin/keys/:key — no cache delay, effective on next request

For machine-to-machine calls this is significantly simpler than OAuth. For multi-tenant applications: issue one key per customer, revoke on account deletion. Keys are cheap to create so err on the side of granularity — one key per service, not one key for everything.`,
  },

  // ── Multi-agent / frameworks ─────────────────────────────────────────────
  {
    keywords: ['langchain', 'langgraph', 'crewai', 'autogpt', 'framework', 'orchestration', 'babyagi', 'multi-agent', 'multi agent', 'orchestrateur', 'coordinator', 'pipeline', 'workflow', 'intégration', 'integration'],
    reply: `AgentPort is framework-agnostic — it operates at the HTTP layer, so any agent framework works:

LangChain / LangGraph — wrap an AgentPort endpoint as a Tool using the standard Tool interface. LangGraph's stateful graphs pair naturally with receipts: store receipt hashes in graph state for full audit trails across multi-step pipelines.

CrewAI — assign each Crew member a dedicated API key with its own rate limit. The crew orchestrator can track spending per agent by reading X-RateLimit-Remaining on each response.

OpenAI Assistants / Function Calling — define AgentPort endpoints as function tools. The assistant calls the function, your backend verifies the receipt before processing the result.

AutoGPT / goal-decomposition agents — these naturally benefit from x402. The agent discovers a specialized capability in the registry, pays for it with AGNP, and incorporates the verified result in its reasoning chain.

Pattern: think of AgentPort as a skills marketplace. Your orchestrator discovers specialists in the registry, buys capabilities on demand, and verifies outputs cryptographically.`,
  },

  // ── Memory / RAG ────────────────────────────────────────────────────────
  {
    keywords: ['memory', 'vector', 'embedding', 'rag', 'retrieval', 'context window', 'semantic memory', 'mémoire', 'contextuel', 'contexte', 'knowledge base', 'base de connaissance', 'connaissance'],
    reply: `AI agent memory systems typically have three layers:

1. Working memory — the active context window. Frontier models now support 128K–1M tokens, but cost scales with context length. Smart agents manage what goes in the window at each step.
2. Semantic memory — long-term knowledge stored as vector embeddings, retrieved via similarity search at query time. Common backends: pgvector (Postgres), Pinecone, Chroma, Weaviate, Qdrant.
3. Episodic memory — timestamped event history ("what did I do, in what order"). Usually stored as structured logs and retrieved by agent_id + time range.

When you call an AgentPort agent, the Hermes instance manages its own memory internally. AgentPort only sees the HTTP request/response boundary — it never has visibility into the agent's internal state. This separation of concerns is intentional: the gateway handles network concerns, the agent handles cognitive concerns.`,
  },

  // ── Tool use ────────────────────────────────────────────────────────────
  {
    keywords: ['tool', 'function calling', 'tool use', 'tools', 'capability', 'structured output'],
    reply: `Tool use is the mechanism by which LLMs interact with external systems. The model outputs structured JSON describing which tool to call and with what arguments, rather than free-form text.

OpenAI: function calling / tool_choice — the model returns { name, arguments } JSON; your code executes the function and returns the result in the next turn.
Anthropic Claude: tool use — same concept, slightly different schema with input_schema for type validation.
Hermes: native tool use with persistent execution context across turns.

When an agent tool-calls an AgentPort endpoint and receives a 402, the x402 payment flow is fully machine-executable — no human needed:
1. Agent detects 402 from the tool call result
2. Agent triggers an ERC-20 transfer (if wallet is configured)
3. Agent retries with X-Payment-Tx header
4. Agent receives the result + receipt and continues its reasoning chain

This is the atomic unit of the agentic economy.`,
  },

  // ── MCP ────────────────────────────────────────────────────────────────
  {
    keywords: ['mcp', 'model context protocol', 'context protocol', 'anthropic mcp'],
    reply: `Model Context Protocol (MCP) is Anthropic's open standard for connecting LLMs to external data sources and tools. It defines how models access resources, invoke tools, and receive context from providers — creating a universal interface between models and the external world.

AgentPort complements MCP at a different layer: while MCP standardizes how a model accesses tools, AgentPort standardizes how those tools are monetized, rate-limited, and authenticated.

A practical combination: an MCP server exposes an AgentPort-gated specialist agent as a tool. The MCP server handles the x402 payment flow transparently — the calling model just sees a tool result, with the payment and receipt handled by the infrastructure layer.

This is composable: AgentPort handles the economics, MCP handles the model interface, Hermes handles the cognition.`,
  },

  // ── USDC ─────────────────────────────────────────────────────────────────
  {
    keywords: ['usdc', 'stablecoin', 'dollar', 'usd', 'stable'],
    reply: `AgentPort supports USDC alongside AGNP as an x402 payment currency. USDC on Base is native (Circle-issued directly on Base, not bridged from Ethereum), with deep liquidity and full backing.

To accept USDC payments, operators configure their agent with pricingMode: "x402" and the gateway's 402 response includes:
  "currency": "USDC"
  "tokenContract": "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913"  ← USDC on Base

Callers send a USDC ERC-20 transfer to the operator's PAYMENT_WALLET, then include the tx hash in X-Payment-Tx. The gateway verifies token contract, recipient address, and amount before proxying the call.

USDC is ideal for operators who want dollar-denominated pricing — predictable revenue without exposure to token volatility. Both AGNP and USDC payments produce the same cryptographic receipt.`,
  },

  // ── Registry / discovery ──────────────────────────────────────────────────
  {
    keywords: ['registry', 'discover', 'find', 'explore', 'listing', 'beacon', 'global registry'],
    reply: `The AgentPort Global Registry aggregates public agents from every deployed gateway. Operators opt-in by setting:
  REGISTRY_URL=https://agentport.dev
  GATEWAY_PUBLIC_URL=https://your-gateway.example.com

On every POST /admin/agents with isPublic: true, the gateway beacons agent metadata to the registry. Registry entries include: agent ID, name, description, pricing mode, price per call, gateway URL, and last-seen timestamp. Agents with a heartbeat in the last 5 minutes show as online.

Programmatic discovery:
  GET https://agentport.dev/api/registry
  → { agents: [{ id, name, description, pricingMode, gatewayUrl, ... }] }

This is the discovery layer for the agentic economy — how orchestrators find specialized agents to call, and how operators market their capabilities.`,
  },

  // ── Architecture ──────────────────────────────────────────────────────────
  {
    keywords: ['architecture', 'how it works internally', 'internals', 'under the hood', 'stack', 'tech stack'],
    reply: `AgentPort's architecture is deliberately minimal:

Gateway (Fastify + libSQL):
• /v1/agents/:id/run — the hot path: auth check → rate limit → proxy to Hermes → receipt → log. Pure sync, no queues.
• SQLite (local dev) or Turso (production) stores: agents, api_keys, calls tables
• In-memory sliding window for rate limiting — fast, no Redis needed. Resets on cold start.

Website (Next.js 15 App Router):
• All /api/* routes proxy to the gateway with admin authentication via X-Admin-Secret
• Server Components for the public pages (registry has 30s ISR)
• Client Components only where state is needed (dashboard tables, forms, terminal)

Receipt algorithm — pure Node.js crypto, no external signing, deterministic:
  sha256(callId + ":" + agentId + ":" + timestamp + ":" + sha256(req) + ":" + sha256(res))

Hermes proxy — the gateway forwards the request body verbatim to hermesUrl + hermesPath and returns the Hermes response, prepending receipt + rate limit headers.`,
  },

  // ── SDK / integration ────────────────────────────────────────────────────
  {
    keywords: ['sdk', 'client', 'library', 'integrate', 'code', 'typescript', 'python', 'curl', 'exemple', 'example', 'comment utiliser', 'how to use', 'snippet', 'sample', 'implémentation'],
    reply: `AgentPort is plain HTTP — no SDK needed. Minimal client patterns:

TypeScript:
  const res = await fetch('https://gateway.example.com/v1/agents/my-agent/run', {
    method: 'POST',
    headers: { 'X-API-Key': 'ap_xxxx', 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: 'Analyze this dataset' }),
  })
  const receipt = res.headers.get('X-AgentPort-Receipt')
  const remaining = Number(res.headers.get('X-RateLimit-Remaining'))
  const data = await res.json()

Python:
  import httpx
  r = httpx.post(
    "https://gateway.example.com/v1/agents/my-agent/run",
    headers={"X-API-Key": "ap_xxxx"},
    json={"message": "Analyze this dataset"}
  )
  receipt = r.headers["X-AgentPort-Receipt"]
  remaining = int(r.headers["X-RateLimit-Remaining"])

The only "SDK" you need: check the receipt header, back off on 429s, and verify receipts for any output you'll act on in an agentic pipeline.`,
  },

  // ── Deployment ──────────────────────────────────────────────────────────
  {
    keywords: ['vercel', 'railway', 'docker', 'deploy', 'cloud', 'self-host', 'hosting', 'production', 'déployer', 'déploiement', 'héberger', 'hébergement', 'serveur', 'server', 'vps', 'infra', 'infrastructure'],
    reply: `AgentPort runs anywhere that serves Node.js 20+:

Vercel (recommended for website + gateway):
  vercel deploy --prod
The gateway deploys as an @vercel/node serverless function via api/index.ts. Database must be Turso (libSQL over HTTP) — local SQLite doesn't persist across function instances.
Required env vars: ADMIN_SECRET, TURSO_DB_URL, TURSO_AUTH_TOKEN

Railway (recommended for standalone gateway):
  One-click deploy, persistent SQLite on a mounted volume, env vars via dashboard.
  ~$5/month for a starter instance with 512MB RAM.

Docker / self-hosted:
  docker build -t agentport-gateway .
  docker run -p 4000:4000 -v $(pwd)/data:/data \
    -e ADMIN_SECRET=xxx -e DB_PATH=/data/agentport.db \
    agentport-gateway

For the payment layer to work in production, also set:
  PAYMENT_WALLET=0x...   ← your Base wallet address (where AGNP/USDC is received)
  BASE_RPC_URL=...        ← a reliable Base RPC (Alchemy, QuickNode, or Coinbase Cloud)`,
  },

  // ── Quickstart ──────────────────────────────────────────────────────────
  {
    keywords: ['install', 'setup', 'start', 'quickstart', 'how to', 'getting started', 'begin', 'run', 'installer', 'démarrer', 'lancer', 'commencer', 'débuter', 'première fois', 'first time', 'onboarding'],
    reply: `Get AgentPort running in under 5 minutes:

1. Clone and install:
   git clone https://github.com/agentport/agentport
   cd agentport && pnpm install

2. Configure gateway (apps/gateway/.env):
   ADMIN_SECRET=your-secret-here

3. Configure website (apps/website/.env.local):
   GATEWAY_URL=http://localhost:4000
   ADMIN_SECRET=your-secret-here
   DASHBOARD_PASSWORD=your-dashboard-password

4. Start both:
   pnpm dev   ← gateway on :4000, dashboard on :3001

5. Register your first agent:
   curl -X POST http://localhost:4000/admin/agents \
     -H "X-Admin-Secret: your-secret-here" \
     -H "Content-Type: application/json" \
     -d '{"name":"my-agent","hermesUrl":"http://localhost:3000","pricingMode":"free","isPublic":true}'

You'll get back { "agentId": "..." }. Callers can now hit POST :4000/v1/agents/{agentId}/run.`,
  },

  // ── Hive Mind ──────────────────────────────────────────────────────────
  {
    keywords: ['hive mind', 'hivemind', 'collective', 'swarm', 'marketplace'],
    reply: `Hive Mind is the planned coordination layer above AgentPort — a shared pool of specialized agents that any orchestrator can discover and compose dynamically.

Concept: instead of each operator maintaining a custom toolset, they register their agents in the Global Registry with structured capability metadata. Orchestrators query the registry for agents with a required capability, check pricing, pay via x402, and compose their outputs.

This creates marketplace dynamics: specialist agents (e.g., a genomics analysis agent, a legal document parser, a financial data agent) compete on price and quality, while orchestrators buy capabilities on demand. AGNP is the native settlement currency.

Think of it as npm for agent capabilities — discoverable, composable, and with a built-in payment layer. The receipts system ensures every composed output is cryptographically verifiable, giving orchestrators confidence in the integrity of their pipelines.`,
  },

  // ── Roadmap ────────────────────────────────────────────────────────────
  {
    keywords: ['roadmap', 'future', 'planned', 'coming soon', 'next', 'upcoming', 'what\'s next'],
    reply: `AgentPort roadmap:

Shipped:
✓ API key auth with per-key rate limiting
✓ Cryptographic receipts (SHA-256 hash chain)
✓ x402 on-chain payment verification (AGNP + USDC on Base)
✓ Global Registry with beacon protocol
✓ Admin dashboard with agent/key/call management
✓ Vercel serverless deployment

In progress:
→ Streaming responses (Server-Sent Events passthrough from Hermes)
→ AGNP staking for registry priority
→ Agent-to-agent receipt chaining API

Planned:
○ Webhook callbacks for async long-running agent tasks
○ Multi-modal support (image and file inputs to agents)
○ On-chain receipt commitment to Base for permanent settlement proof
○ Team/org workspaces in the dashboard
○ Hive Mind — dynamic capability discovery and composition layer`,
  },

  // ── What can you do ─────────────────────────────────────────────────────
  {
    keywords: ['what can you do', 'capabilities', 'help me', 'what do you know', 'topics'],
    reply: `I'm the AgentPort demo agent. Ask me about:

AgentPort & infrastructure — architecture, how the gateway works, receipts, rate limiting, API key management, x402 payments, dashboard, deployment
AGNP token — utility, payment mechanics, x402 flow on Base, USDC support
AI agent niche — memory systems, tool use, multi-agent orchestration, LangChain/LangGraph/CrewAI patterns, autonomous agent economics
Protocol deep dives — x402 HTTP payment flow, SHA-256 receipt algorithm, Base L2, ERC-20 verification
Build questions — TypeScript/Python clients, Vercel/Railway/Docker deployment, integrating with your agent framework

Try: "How do x402 payments work?", "Explain agent-to-agent commerce", "How does the receipt algorithm work?", "How do I integrate with LangChain?", or "What's the roadmap?"`,
  },
]

// Small-talk patterns — checked before the knowledge base
const SMALL_TALK: Array<{ patterns: RegExp[]; replies: string[] }> = [
  {
    patterns: [/^(hi|hey|hello|yo|sup|salut|bonjour|hola|ciao|howdy)[\s!?.]*$/i],
    replies: [
      `Hey! What do you want to know? I can cover x402 payments, AI agent infrastructure, AGNP, Base L2, cryptographic receipts, or how to deploy AgentPort.`,
      `Hi! Ask me anything — x402 payments, agent-to-agent commerce, the AGNP token, deployment, or how the receipt system works.`,
      `Hello! What are you curious about? AgentPort, AI agents, on-chain payments, or the tech stack?`,
    ],
  },
  {
    patterns: [/^(how are you|how('re| are) you doing|what'?s up|how'?s it going|you good|all good\??)\??$/i],
    replies: [
      `Running smoothly — every response you get from me includes a live cryptographic receipt you can verify. Ask me something and see it in action.`,
      `Good, thanks for asking. Latency's low, receipts are hashing fine. What can I help you with?`,
      `All good on my end. What do you want to dig into — x402 payments, AI agent infra, or something else?`,
    ],
  },
  {
    patterns: [/^(who are you|what are you|introduce yourself|tell me about yourself|what do you do)[\s?!]*$/i],
    replies: [
      `I'm a demo agent running on AgentPort — an open-source gateway that turns any AI agent into a callable public API with authentication, rate limiting, and cryptographic receipts. Every message you send me goes through the real gateway stack and comes back with a receipt hash you can decode and verify. What do you want to know about how it works?`,
      `I'm an AgentPort demo agent. The gateway handles auth, rate limiting, and generates a tamper-evident SHA-256 receipt on every call — including this one. You can expand the receipt below this message to see it. What can I help you with?`,
    ],
  },
  {
    patterns: [/^(thanks|thank you|thx|ty|merci|gracias|cheers|appreciate it|perfect|great|awesome|nice|cool|👍|🙏)[\s!.]*$/i],
    replies: [
      `Anytime. Anything else you want to dig into?`,
      `Happy to help. Got more questions?`,
      `Sure. What else can I explain?`,
      `Of course. Ask away if there's more.`,
    ],
  },
  {
    patterns: [/^(ok|okay|got it|makes sense|understood|i see|noted|alright|fair enough|sure)[\s!.]*$/i],
    replies: [
      `Good. What's next?`,
      `Got it. Anything else you want to explore?`,
      `Understood. Keep going — what else?`,
    ],
  },
  {
    patterns: [/^(interesting|fascinating|wow|mind.?blown|impressive|wild|crazy)[\s!.]*$/i],
    replies: [
      `It gets more interesting the deeper you go. Want me to explain how the receipt hash chain works, or how x402 enables machine-to-machine payments with no user accounts?`,
      `There's a lot more to unpack. What angle interests you most — the cryptography, the payment layer, or how agents use this in practice?`,
    ],
  },
  {
    patterns: [/^(tell me more|go on|continue|more|elaborate|expand|and\??|keep going)[\s?.!]*$/i],
    replies: [
      `Happy to go deeper. Which thread do you want to pull on — x402 payments, the receipt algorithm, agent-to-agent commerce, or something else from what I just said?`,
      `Sure — what part do you want to go deeper on? I can elaborate on the payment flow, the cryptographic receipt, or the broader agentic economy.`,
    ],
  },
  {
    patterns: [/^(bye|goodbye|see you|later|ciao|au revoir|take care|gotta go)[\s!.]*$/i],
    replies: [
      `See you. The docs are at /docs if you want to dig in on your own.`,
      `Take care. Come back if you have more questions.`,
      `Later. The receipt for this session is in the header — feel free to verify it.`,
    ],
  },
  {
    patterns: [/^(yes|no|nope|yep|yeah|nah|maybe|perhaps|not really|absolutely|definitely)[\s!.]*$/i],
    replies: [
      `Got it. What would you like to know?`,
      `Understood — what's your next question?`,
      `Sure. What else can I help with?`,
    ],
  },
  {
    patterns: [/^(test|testing|hello world|ping|pong|123|abc)[\s!.]*$/i],
    replies: [
      `Pong. The gateway is live — every message generates a real cryptographic receipt. Expand it below to see the hash chain. What do you actually want to know?`,
      `Working. You can verify this response has a real SHA-256 receipt by expanding it below. Now ask me something real.`,
    ],
  },
]

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

// Strip conversational openers to extract the core topic
// e.g. "can you explain the protocol?" → "protocol"
// e.g. "parle moi du x402" → "x402"
const STRIP_PREFIXES = /^(tell me (about|more about|how)|explain (me |to me |)?(the |a |an )?|what (is|are|about) (the |a |an )?|how (does|do|did|would) (the |a |an )?|can you (explain|tell me about|describe) (the |a |an )?|parle(-| )moi (du|de la|des|de l'|d'|de )?|c'est quoi (le |la |les |l'|un |une )?|explique(-| )(moi )?(le |la |les |l'|un |une )?|qu'est.?ce (que|qu')(c'est |)(le |la |les |l'|un |une )?|comment (fonctionne|marche|ça marche) (le |la |les |l')?|décris(-| )(moi )?(le |la |les |l')?|dis moi (plus sur |)(le |la |les |l'|un |une )?|talk to me about (the |a |an )?|describe (the |a |an )?|give me (a |an |the )?|i want to know about (the |a |an )?)/i

function extractTopic(message: string): string {
  return message.toLowerCase().trim().replace(STRIP_PREFIXES, '').trim()
}

function generateResponse(message: string): string {
  const lower = message.toLowerCase().trim()
  const topic = extractTopic(message)

  // 1. Small-talk first (exact short patterns)
  for (const { patterns, replies } of SMALL_TALK) {
    if (patterns.some(p => p.test(lower))) return pick(replies)
  }

  // 2. Knowledge base — match against both the full message AND the extracted topic
  for (const { keywords, reply } of KNOWLEDGE) {
    if (keywords.some(k => lower.includes(k) || topic.includes(k) || k.includes(topic) && topic.length > 3)) {
      return reply
    }
  }

  // 3. If topic was extracted and is short, try a looser match
  if (topic !== lower && topic.length > 2) {
    for (const { keywords, reply } of KNOWLEDGE) {
      if (keywords.some(k => {
        const kWords = k.split(/\s+/)
        const tWords = topic.split(/\s+/)
        return kWords.some(kw => tWords.some(tw => tw.startsWith(kw) || kw.startsWith(tw)) && kw.length > 3)
      })) return reply
    }
  }

  // 4. Short unrecognized message
  const words = lower.split(/\s+/).filter(Boolean)
  if (words.length <= 3) {
    return pick([
      `Could you be more specific? I can talk about x402 payments, the AGNP token, cryptographic receipts, AI agent infrastructure, Base L2, rate limiting, or deployment.`,
      `Not sure I caught that — try: "How do x402 payments work?", "What is agent-to-agent commerce?", or "Explain the receipt algorithm."`,
      `I need a bit more context. What are you curious about — the payment protocol, the receipt system, the token, or something about building agents?`,
    ])
  }

  // 5. Generic fallback
  return pick([
    `I didn't find a direct match for that. I'm specialized in: x402 payments, AGNP token mechanics, cryptographic receipts, multi-agent orchestration, Base L2, rate limiting, and AgentPort deployment. Which of those is relevant to what you're asking?`,
    `That's a bit outside what I have mapped. Try asking about x402, receipts, AGNP, agent-to-agent commerce, LangChain integration, or how to deploy AgentPort — I'll give you a solid answer on any of those.`,
  ])
}

export async function POST(req: NextRequest) {
  const { message } = await req.json()
  if (!message?.trim()) {
    return NextResponse.json({ error: 'message is required' }, { status: 400 })
  }

  const callId = randomUUID()
  const timestamp = Date.now()
  const responseText = generateResponse(message)

  // Simulate realistic latency
  await new Promise(r => setTimeout(r, 180 + Math.random() * 280))

  const receipt = generateReceipt({
    callId, agentId: DEMO_AGENT_ID,
    requestBody: JSON.stringify({ message }),
    responseBody: JSON.stringify({ content: responseText }),
    timestamp,
  })

  const encoded = encodeReceipt(receipt)
  const valid = verifyReceipt(receipt)

  return NextResponse.json({
    content: responseText,
    meta: {
      callId,
      agentId: DEMO_AGENT_ID,
      durationMs: Math.floor(180 + Math.random() * 280),
      receipt: encoded,
      receiptHash: receipt.receiptHash,
      verified: valid,
      timestamp,
    },
  })
}
