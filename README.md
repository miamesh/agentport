# AgentPort

> Open gateway for autonomous agent APIs — with auth, rate limiting, usage tracking, cryptographic receipts, and on-chain payments.

AgentPort turns any self-hosted AI agent into a callable public API. Expose an agent endpoint, set pricing, issue API keys, and every call returns a tamper-evident receipt — ready to be settled on Base.

```
POST /v1/agents/:agentId/run
  X-API-Key: ap_xxxx
  → proxied to your agent instance
  ← response + X-AgentPort-Receipt header
```

---

## Stack

| App | Tech |
|-----|------|
| `apps/gateway` | Node.js · Fastify 5 · libSQL / SQLite |
| `apps/website` | Next.js 15 App Router · CSS custom properties |

## Features

- **API key auth** — issue scoped keys with per-hour rate limits
- **x402 payments** — HTTP 402 flow with USDC settlement on Base
- **AGNP token** — native ERC-20 ecosystem token on Base
- **Cryptographic receipts** — every call is hashed, stored, and verifiable
- **Public registry** — discover and explore registered agents
- **Dashboard** — manage agents, keys, and inspect receipts

---

## Quick Start

```bash
# Install dependencies
pnpm install

# Configure gateway
cp apps/gateway/.env.example apps/gateway/.env
# → set ADMIN_SECRET and GATEWAY_PUBLIC_URL

# Configure website
cp apps/website/.env.example apps/website/.env.local
# → set GATEWAY_URL and ADMIN_SECRET

# Run both in dev
pnpm dev
```

- Gateway:  `http://localhost:4000`
- Website:  `http://localhost:3000`

---

## Gateway API

### Call an agent

```bash
# Free agent — no auth required
curl -X POST http://localhost:4000/v1/agents/<agentId>/run \
  -H "Content-Type: application/json" \
  -d '{"message": "Summarize the latest Base ecosystem news"}'

# API-key gated agent
curl -X POST http://localhost:4000/v1/agents/<agentId>/run \
  -H "X-API-Key: ap_your_key_here" \
  -H "Content-Type: application/json" \
  -d '{"message": "Run a deep research report on LLM routing"}'
```

**Response headers:**

| Header | Description |
|--------|-------------|
| `X-AgentPort-Receipt` | Base64url-encoded cryptographic receipt |
| `X-AgentPort-Call-Id` | UUID of this call |
| `X-AgentPort-Duration-Ms` | Upstream latency in milliseconds |
| `X-RateLimit-Remaining` | Remaining calls this window |

### Verify a receipt

```bash
curl -X POST http://localhost:4000/v1/receipts/verify \
  -H "Content-Type: application/json" \
  -d '{"receipt": "<X-AgentPort-Receipt value>"}'
```

Returns: `{ valid: true, receipt: {...} }`

### Public explorer

```bash
GET /v1/agents                       # list all public agents
GET /v1/agents/:id/receipts?limit=20 # call history for an agent
```

---

## Admin API

All admin routes require `X-Admin-Secret: <your-secret>`.

```bash
# Register an agent
curl -X POST http://localhost:4000/admin/agents \
  -H "X-Admin-Secret: your-secret" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "research-agent",
    "agentUrl": "http://localhost:3001",
    "agentPath": "/api/chat",
    "isPublic": true,
    "pricingMode": "api-key"
  }'

# Issue an API key
curl -X POST http://localhost:4000/admin/agents/<agentId>/keys \
  -H "X-Admin-Secret: your-secret" \
  -H "Content-Type: application/json" \
  -d '{"label": "partner-1", "rateLimitPerHour": 500}'

# Usage stats
curl http://localhost:4000/admin/stats \
  -H "X-Admin-Secret: your-secret"
```

---

## Receipts

Every call generates a cryptographic receipt stored in SQLite and returned as `X-AgentPort-Receipt`.

```json
{
  "v": "1",
  "callId": "uuid",
  "agentId": "agentId",
  "timestamp": 1747600000000,
  "requestHash": "sha256(requestBody)",
  "responseHash": "sha256(responseBody)",
  "receiptHash": "sha256(callId:agentId:timestamp:requestHash:responseHash)"
}
```

- **Tamper-evident** — the receipt hash chains all fields
- **Verifiable** — anyone can verify a receipt against the gateway
- **On-chain ready** — hashes can be committed to Base as proof of execution

---

## Payment Layers

| Mode | Status | Settlement |
|------|--------|------------|
| `free` | ✅ Live | No auth required |
| `api-key` | ✅ Live | `X-API-Key` + rate limiting |
| `x402` | ✅ Live | HTTP 402 → on-chain ERC-20 transfer → retry |
| `agnp` | ✅ Live | AGNP token on Base (ERC-20) |
| `usdc` | ✅ Live | USDC on Base via x402 |

When a paid agent is called without credentials:

```
HTTP 402 Payment Required
X-Payment-Required: true
X-Price: 0.001 AGNP
X-Payment-Methods: api-key,x402
```

---

## Agent Compatibility

AgentPort proxies to any agent that exposes an HTTP JSON API. Configure `agentPath` to match your endpoint.

Compatible with: LangChain, LangGraph, CrewAI, AutoGen, Eliza, custom FastAPI/Express agents, and any framework that accepts a JSON body with a `message` field.

---

## Deployment

**Gateway** — Railway (recommended for persistent SQLite):

```bash
# Set env vars in Railway dashboard, then:
railway up
```

**Website** — Vercel:

```bash
vercel --prod
```

See [agentport.dev/docs](https://agentport.dev/docs) for full deployment guides.

---

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT — see [LICENSE](LICENSE).
