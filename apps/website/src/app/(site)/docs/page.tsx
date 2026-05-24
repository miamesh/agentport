import type { Metadata } from 'next'
import Link from 'next/link'
import { CodeBlock } from '@/components/CodeBlock'

export const metadata: Metadata = {
  title: 'Docs — AgentPort',
  description: 'Complete AgentPort API reference, deployment guide, environment variables, receipt algorithm, and integration examples.',
}

/* ── Typography helpers ──────────────────────────────── */
function H2({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2 id={id} style={{ fontSize: 22, fontWeight: 800, letterSpacing: '-0.03em', color: 'var(--text)', margin: '64px 0 14px', paddingTop: 8, scrollMarginTop: 80 }}>
      {children}
    </h2>
  )
}
function H3({ id, children }: { id?: string; children: React.ReactNode }) {
  return (
    <h3 id={id} style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)', margin: '32px 0 10px', scrollMarginTop: 80 }}>
      {children}
    </h3>
  )
}
function H4({ children }: { children: React.ReactNode }) {
  return <h4 style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)', margin: '20px 0 6px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{children}</h4>
}
function P({ children }: { children: React.ReactNode }) {
  return <p style={{ fontSize: 14, color: 'var(--text-dim)', lineHeight: 1.78, marginBottom: 14 }}>{children}</p>
}
function Code({ children }: { children: React.ReactNode }) {
  return <code style={{ background: 'var(--surface2)', border: '1px solid var(--border)', padding: '1px 6px', borderRadius: 5, fontFamily: 'var(--font-mono, ui-monospace)', fontSize: 12.5, color: 'var(--amber)' }}>{children}</code>
}
function Pre({ children, lang }: { children: React.ReactNode; lang?: string }) {
  return <CodeBlock lang={lang ?? 'bash'}>{children}</CodeBlock>
}
function Badge({ method }: { method: 'GET' | 'POST' | 'PATCH' | 'DELETE' }) {
  const cls = { GET: 'badge-green', POST: 'badge-blue', PATCH: 'badge-yellow', DELETE: 'badge-red' }[method]
  return <span className={`badge ${cls}`} style={{ fontSize: 10, marginRight: 8, fontFamily: 'var(--font-mono, ui-monospace)', letterSpacing: '0.04em' }}>{method}</span>
}
function Endpoint({ method, path }: { method: 'GET' | 'POST' | 'PATCH' | 'DELETE'; path: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 0, marginBottom: 14, marginTop: 6, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, padding: '8px 14px', width: 'fit-content' }}>
      <Badge method={method} />
      <code style={{ fontFamily: 'var(--font-mono, ui-monospace)', fontSize: 13, color: 'var(--text)' }}>{path}</code>
    </div>
  )
}
function ParamTable({ rows }: { rows: [string, string, string, string][] }) {
  return (
    <div style={{ border: '1px solid var(--border)', borderRadius: 8, overflow: 'hidden', marginBottom: 20 }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
        <thead>
          <tr style={{ background: 'var(--surface)' }}>
            {['Field', 'Type', 'Required', 'Description'].map(h => (
              <th key={h} style={{ padding: '9px 14px', color: 'var(--muted)', fontWeight: 600, fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.07em', textAlign: 'left', borderBottom: '1px solid var(--border)' }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([field, type, req, desc]) => (
            <tr key={field} style={{ borderBottom: '1px solid rgba(39,39,32,0.6)' }}>
              <td style={{ padding: '10px 14px' }}><code style={{ fontFamily: 'var(--font-mono, ui-monospace)', fontSize: 12, color: 'var(--amber)' }}>{field}</code></td>
              <td style={{ padding: '10px 14px', color: 'var(--blue)', fontFamily: 'var(--font-mono, ui-monospace)', fontSize: 12 }}>{type}</td>
              <td style={{ padding: '10px 14px' }}><span className={`badge ${req === 'yes' ? 'badge-amber' : 'badge-gray'}`} style={{ fontSize: 10 }}>{req}</span></td>
              <td style={{ padding: '10px 14px', color: 'var(--text-dim)', lineHeight: 1.55 }}>{desc}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
function EnvTable({ rows }: { rows: [string, string, string][] }) {
  return (
    <div style={{ border: '1px solid var(--border)', borderRadius: 8, overflow: 'hidden', marginBottom: 20 }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
        <thead>
          <tr style={{ background: 'var(--surface)' }}>
            {['Variable', 'Default', 'Description'].map(h => (
              <th key={h} style={{ padding: '9px 14px', color: 'var(--muted)', fontWeight: 600, fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.07em', textAlign: 'left', borderBottom: '1px solid var(--border)' }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([key, def, desc]) => (
            <tr key={key} style={{ borderBottom: '1px solid rgba(39,39,32,0.6)' }}>
              <td style={{ padding: '10px 14px' }}><code style={{ fontFamily: 'var(--font-mono, ui-monospace)', fontSize: 12, color: 'var(--amber)' }}>{key}</code></td>
              <td style={{ padding: '10px 14px', color: 'var(--text-dim)', fontFamily: 'var(--font-mono, ui-monospace)', fontSize: 12 }}>{def || <span style={{ color: 'var(--muted)' }}>—</span>}</td>
              <td style={{ padding: '10px 14px', color: 'var(--text-dim)', lineHeight: 1.55 }}>{desc}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
function Callout({ type, children }: { type: 'note' | 'warning' | 'tip'; children: React.ReactNode }) {
  const styles = {
    note:    { bg: 'rgba(107,140,186,0.07)', border: 'rgba(107,140,186,0.25)', color: 'var(--blue)',   label: 'Note' },
    warning: { bg: 'rgba(168,88,88,0.07)',   border: 'rgba(168,88,88,0.25)',   color: 'var(--red)',    label: 'Warning' },
    tip:     { bg: 'var(--amber-dim)',        border: 'rgba(201,138,58,0.25)', color: 'var(--amber)',  label: 'Tip' },
  }[type]
  return (
    <div style={{ background: styles.bg, border: `1px solid ${styles.border}`, borderRadius: 8, padding: '12px 16px', marginBottom: 18, display: 'flex', gap: 12, fontSize: 13.5, color: 'var(--text-dim)', lineHeight: 1.65 }}>
      <span style={{ color: styles.color, fontWeight: 700, flexShrink: 0 }}>{styles.label}:</span>
      <span>{children}</span>
    </div>
  )
}

/* ── Sidebar nav ─────────────────────────────────────── */
const NAV = [
  { label: 'Introduction',       id: 'introduction' },
  { label: 'Architecture',       id: 'architecture' },
  { label: 'Quick Start',        id: 'quickstart' },
  { label: 'Environment Vars',   id: 'env-vars' },
  { label: 'Deployment',         id: 'deployment',  children: [
    { label: 'Vercel',           id: 'deploy-vercel' },
    { label: 'Railway',          id: 'deploy-railway' },
    { label: 'Self-hosted',      id: 'deploy-self' },
  ]},
  { label: 'Authentication',     id: 'auth' },
  { label: 'Rate Limiting',      id: 'rate-limiting' },
  { label: 'Receipts',           id: 'receipts-concept' },
  { label: 'Payments',           id: 'payments' },
  { label: 'Public API',         id: 'public-api',  children: [
    { label: 'Run Agent',        id: 'run-agent' },
    { label: 'List Agents',      id: 'list-agents' },
    { label: 'List Receipts',    id: 'list-receipts' },
    { label: 'Verify Receipt',   id: 'verify-receipt' },
    { label: 'Health',           id: 'health' },
  ]},
  { label: 'Admin API',          id: 'admin-api',   children: [
    { label: 'Register Agent',   id: 'admin-register' },
    { label: 'List Agents',      id: 'admin-list' },
    { label: 'Update Agent',     id: 'admin-update' },
    { label: 'Delete Agent',     id: 'admin-delete' },
    { label: 'Issue API Key',    id: 'admin-key-create' },
    { label: 'List Keys',        id: 'admin-key-list' },
    { label: 'Revoke Key',       id: 'admin-key-revoke' },
    { label: 'Stats',            id: 'admin-stats' },
  ]},
  { label: 'Errors Reference',   id: 'errors' },
  { label: 'SDK Examples',       id: 'sdk' },
]

const GATEWAY = 'https://your-gateway.vercel.app'

/* ── Page ────────────────────────────────────────────── */
export default function DocsPage() {
  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>

      {/* ── Sidebar ───────────────────────────────────── */}
      <aside className="docs-sidebar" style={{
        width: 220, flexShrink: 0,
        position: 'sticky', top: 64, height: 'calc(100vh - 64px)',
        overflowY: 'auto', padding: '32px 0 32px 0',
        borderRight: '1px solid var(--border)',
        flexDirection: 'column', gap: 2,
      }}>
        <div style={{ paddingLeft: 24, paddingBottom: 12, fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--muted)' }}>Docs</div>
        {NAV.map(item => (
          <div key={item.id}>
            <a href={`#${item.id}`} className="docs-nav-link">{item.label}</a>
            {'children' in item && item.children?.map(child => (
              <a key={child.id} href={`#${child.id}`} className="docs-nav-child">{child.label}</a>
            ))}
          </div>
        ))}
      </aside>

      {/* ── Content ───────────────────────────────────── */}
      <main style={{ flex: 1, minWidth: 0 }}>
        <div style={{ maxWidth: 760, margin: '0 auto', padding: '48px 40px 120px' }}>

          {/* Header */}
          <div style={{ marginBottom: 52 }}>
            <span className="badge badge-gray" style={{ marginBottom: 16 }}>Documentation</span>
            <h1 style={{ fontSize: 38, fontWeight: 900, letterSpacing: '-0.04em', lineHeight: 1.08, marginBottom: 18 }}>
              AgentPort <span className="grad-amber">API Reference</span>
            </h1>
            <p style={{ fontSize: 16, color: 'var(--text-dim)', lineHeight: 1.7, maxWidth: 560 }}>
              AgentPort wraps any Hermes agent with authentication, rate limiting, cryptographic receipts, and on-chain payment routing. This page documents every endpoint, environment variable, and internal algorithm.
            </p>
          </div>

          <div className="divider" style={{ marginBottom: 0 }} />

          {/* ══ INTRODUCTION ══════════════════════════════ */}
          <H2 id="introduction">Introduction</H2>
          <P>
            AgentPort is a self-hosted API gateway purpose-built for Hermes agents running in the AgentPort ecosystem. It sits between the world and your agent, handling four concerns so your agent doesn&apos;t have to:
          </P>
          <ul style={{ paddingLeft: 20, marginBottom: 18 }}>
            {[
              ['Authentication', 'Admin secrets for operators, API keys for callers. Keys are scoped per-agent and revocable without redeploying.'],
              ['Rate limiting', 'Per-key sliding-window rate limiter with in-memory state. Limits exposed via standard response headers.'],
              ['Cryptographic receipts', 'Every call generates a tamper-evident SHA-256 receipt binding call ID, agent ID, timestamp, and full request/response hashes. Returned in the HTTP response header; verifiable without trusting the gateway.'],
              ['Payment routing', 'Three progressive layers: free access, API-key gated access, and trustless x402 on-chain AGNP micropayments on Base. No rewrites between layers.'],
            ].map(([name, desc]) => (
              <li key={name as string} style={{ marginBottom: 10, fontSize: 14, color: 'var(--text-dim)', lineHeight: 1.65 }}>
                <strong style={{ color: 'var(--text)' }}>{name as string}</strong> — {desc as string}
              </li>
            ))}
          </ul>
          <P>
            The gateway is a Fastify application (Node.js 20+) with a libSQL/SQLite database. In production it deploys as a Vercel serverless function or as a long-running process on Railway or any VPS.
          </P>

          {/* ══ ARCHITECTURE ══════════════════════════════ */}
          <H2 id="architecture">Architecture</H2>
          <P>
            A single gateway deployment manages multiple Hermes agents. The call flow is:
          </P>
          <Pre>{`Caller → AgentPort Gateway → Hermes Agent
         ↓
   [auth check]         validates x-api-key or x-payment-tx
   [rate limit]         sliding-window counter per key
   [proxy call]         POST hermesUrl/hermesPath with caller body
   [receipt gen]        sha256(callId:agentId:ts:reqHash:resHash)
   [log to db]          INSERT INTO calls(...)
         ↓
   Response + X-AgentPort-Receipt header`}</Pre>
          <P>
            The database stores three tables: <Code>agents</Code>, <Code>api_keys</Code>, and <Code>calls</Code>. Rate limiting is kept in-memory (not persisted); it resets on restart. This is intentional — a restarted gateway should not carry over old counters from a previous window.
          </P>

          <H3>Data model</H3>
          <Pre>{`agents
  id            TEXT  PK        8-char UUID prefix
  name          TEXT
  hermes_url    TEXT            base URL of the upstream Hermes instance
  hermes_path   TEXT  DEFAULT /api/chat
  description   TEXT
  is_public     INT   0|1       listed in the public registry
  pricing_mode  TEXT  free|per_call
  price_per_call TEXT           AGNP amount string
  created_at    INT             Unix ms

api_keys
  key           TEXT  PK        "ap_" + 32 random base64url chars
  agent_id      TEXT            FK → agents.id
  label         TEXT
  rate_limit_per_hour  INT
  is_active     INT   0|1       0 = revoked (soft-delete)
  created_at    INT

calls
  id            TEXT  PK        full UUID
  agent_id      TEXT
  api_key       TEXT  nullable
  request_hash  TEXT            sha256 of raw request body
  response_hash TEXT            sha256 of upstream response body
  receipt_hash  TEXT            sha256 of the receipt preimage
  status_code   INT
  duration_ms   INT
  payment_tx    TEXT            x402 transaction hash if applicable
  created_at    INT`}</Pre>

          {/* ══ QUICK START ═══════════════════════════════ */}
          <H2 id="quickstart">Quick Start</H2>
          <P>Three commands from zero to a callable agent:</P>
          <Pre>{`# 1. Register your Hermes agent
curl -X POST ${GATEWAY}/admin/agents \\
  -H "x-admin-secret: $ADMIN_SECRET" \\
  -H "Content-Type: application/json" \\
  -d '{
    "name":         "my-analyst",
    "hermesUrl":    "https://my-hermes.up.railway.app",
    "hermesPath":   "/api/chat",
    "description":  "Financial data analyst",
    "isPublic":     true,
    "pricingMode":  "per_call",
    "pricePerCall": "0.01"
  }'
# → { "agentId": "a1b2c3d4", "endpoint": "/v1/agents/a1b2c3d4/run" }

# 2. Issue an API key for a caller
curl -X POST ${GATEWAY}/admin/agents/a1b2c3d4/keys \\
  -H "x-admin-secret: $ADMIN_SECRET" \\
  -H "Content-Type: application/json" \\
  -d '{ "label": "partner-1", "rateLimitPerHour": 500 }'
# → { "key": "ap_xxxxxxxxxxxxxxxxxxxxxxxxxxxx", ... }

# 3. Call the agent
curl -X POST ${GATEWAY}/v1/agents/a1b2c3d4/run \\
  -H "x-api-key: ap_xxxxxxxxxxxxxxxxxxxxxxxxxxxx" \\
  -H "Content-Type: application/json" \\
  -d '{ "messages": [{ "role": "user", "content": "Analyze AGNP liquidity" }] }'
# ← 200 OK
# X-AgentPort-Receipt: eyJ2IjoiMSIsImNhbGxJZCI6...
# X-AgentPort-Duration-Ms: 284
# X-RateLimit-Remaining: 499`}</Pre>

          {/* ══ ENVIRONMENT VARIABLES ═════════════════════ */}
          <H2 id="env-vars">Environment Variables</H2>
          <P>These apply to the <strong style={{ color: 'var(--text)' }}>gateway</strong> (<Code>apps/gateway/.env</Code>).</P>
          <EnvTable rows={[
            ['PORT',              '4000',                  'TCP port the Fastify server binds to.'],
            ['ADMIN_SECRET',      'dev-secret',            'Secret required on all /admin/* routes via the x-admin-secret header. Change this in production.'],
            ['DB_PATH',           './agentport.db',        'Path to the local SQLite database file. Ignored when TURSO_DB_URL is set.'],
            ['TURSO_DB_URL',      '—',                     'libsql:// URL for a remote Turso database. When set, overrides DB_PATH. Required for Vercel (ephemeral FS).'],
            ['TURSO_AUTH_TOKEN',  '—',                     'Auth token for the Turso database. Required when TURSO_DB_URL is set.'],
            ['REGISTRY_URL',      '—',                     'URL of the central AgentPort registry. When set, newly public agents send a beacon POST on registration.'],
            ['REGISTRY_SECRET',   '—',                     'Shared secret for authenticating beacon pushes to the registry.'],
            ['GATEWAY_PUBLIC_URL','—',                     'Public base URL of this gateway, included in beacon payloads so the registry knows how to reach it.'],
            ['PAYMENT_WALLET',    '—',                     'Operator wallet address on Base. Callers send AGNP here for x402 payments.'],
            ['BASE_RPC_URL',      'https://mainnet.base.org','Base chain RPC endpoint used to verify x402 payment transactions.'],
            ['NODE_ENV',          'development',           'Set to production in production deployments. Affects log level and cookie security.'],
          ]} />

          <P>These apply to the <strong style={{ color: 'var(--text)' }}>website</strong> (<Code>apps/website/.env.local</Code>).</P>
          <EnvTable rows={[
            ['GATEWAY_URL',       'http://localhost:4000', 'URL the website server-side API routes use to reach the gateway. Should point to your deployed gateway in production.'],
            ['ADMIN_SECRET',      'dev-secret',            'Must match the gateway\'s ADMIN_SECRET. Used server-side only (not exposed to the browser).'],
            ['DASHBOARD_PASSWORD','changeme',              'Password to access the dashboard. Hashed into a session token via HMAC-SHA256.'],
            ['REGISTRY_SECRET',   'change-me',            'Used by the website\'s /api/registry endpoint to authenticate incoming beacon pushes from gateways.'],
            ['NEXT_PUBLIC_SITE_URL','http://localhost:3002','Canonical URL of the website. Used for Open Graph and canonical link tags.'],
          ]} />

          <Callout type="warning">
            Never commit <Code>ADMIN_SECRET</Code> or <Code>DASHBOARD_PASSWORD</Code> to version control. Add <Code>.env</Code> and <Code>.env.local</Code> to your <Code>.gitignore</Code>.
          </Callout>

          {/* ══ DEPLOYMENT ════════════════════════════════ */}
          <H2 id="deployment">Deployment</H2>

          <H3 id="deploy-vercel">Vercel (recommended)</H3>
          <P>
            The gateway ships as a Vercel serverless function via <Code>apps/gateway/api/index.ts</Code>. Because Vercel&apos;s filesystem is ephemeral, you must use a remote Turso database.
          </P>
          <Pre>{`# 1. Create a Turso database
turso db create agentport

# 2. Get credentials
turso db show agentport          # → TURSO_DB_URL
turso db tokens create agentport # → TURSO_AUTH_TOKEN

# 3. Set env vars in Vercel
vercel env add TURSO_DB_URL
vercel env add TURSO_AUTH_TOKEN
vercel env add ADMIN_SECRET
vercel env add GATEWAY_PUBLIC_URL  # e.g. https://agentport-xyz.vercel.app
vercel env add PAYMENT_WALLET      # your Base wallet address

# 4. Deploy
vercel --prod`}</Pre>
          <Callout type="note">
            Serverless functions on Vercel restart frequently. The rate limiter is in-memory and will reset between invocations. For production rate limiting, consider replacing the in-memory store with a Redis/Upstash adapter.
          </Callout>

          <H3 id="deploy-railway">Railway</H3>
          <P>
            Railway runs the gateway as a persistent Node.js process — the rate limiter stays warm between requests and you can use a local SQLite file (though a Turso remote DB is still recommended for reliability).
          </P>
          <Pre>{`# railway.toml (in apps/gateway/)
[build]
  builder    = "NIXPACKS"
  buildCommand = "pnpm build"

[deploy]
  startCommand = "node dist/index.js"
  healthcheckPath = "/health"

# Set env vars in the Railway dashboard:
# PORT, ADMIN_SECRET, DB_PATH (or TURSO_*), GATEWAY_PUBLIC_URL`}</Pre>

          <H3 id="deploy-self">Self-hosted</H3>
          <P>Any server with Node.js 20+ and a process manager (PM2, systemd) works.</P>
          <Pre>{`cd apps/gateway
pnpm build                     # compiles TypeScript → dist/
node dist/index.js             # or: pm2 start dist/index.js --name agentport

# With a .env file:
# tsx watch --env-file=.env src/index.ts   (dev)
# node dist/index.js                        (production, after build)`}</Pre>

          {/* ══ AUTHENTICATION ════════════════════════════ */}
          <H2 id="auth">Authentication</H2>
          <H3>Admin secret</H3>
          <P>
            All <Code>/admin/*</Code> routes require the <Code>x-admin-secret</Code> header matching the gateway&apos;s <Code>ADMIN_SECRET</Code> env var. This is your operator credential — keep it out of client-side code.
          </P>
          <Pre>{`# Correct
curl -H "x-admin-secret: $ADMIN_SECRET" ${GATEWAY}/admin/stats

# Missing → 401
{ "error": "Unauthorized" }`}</Pre>

          <H3>API keys</H3>
          <P>
            API keys are issued per-agent via <Code>POST /admin/agents/:id/keys</Code>. They are prefixed <Code>ap_</Code> followed by 32 bytes of cryptographically random data encoded as base64url (totaling ~46 characters).
          </P>
          <P>
            Callers include the key in the <Code>x-api-key</Code> request header. The gateway looks up the key in the database, verifies it is active and scoped to the requested agent, then proceeds to rate-limit checking. Keys that are revoked (soft-deleted via <Code>DELETE /admin/keys/:key</Code>) immediately stop working — no redeploy needed.
          </P>
          <Pre>{`# Call a paid agent with an API key
curl -X POST ${GATEWAY}/v1/agents/:agentId/run \\
  -H "x-api-key: ap_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx" \\
  -H "Content-Type: application/json" \\
  -d '{ "messages": [{ "role": "user", "content": "Hello" }] }'`}</Pre>

          <H3>Dashboard session</H3>
          <P>
            The website dashboard uses a separate password (<Code>DASHBOARD_PASSWORD</Code>) that produces a signed session cookie via <Code>POST /api/auth/login</Code>. The cookie is HTTP-only, <Code>SameSite=lax</Code>, and valid for 7 days. Sessions are signed with <Code>HMAC-SHA256</Code> using <Code>ADMIN_SECRET</Code> as the key.
          </P>

          {/* ══ RATE LIMITING ═════════════════════════════ */}
          <H2 id="rate-limiting">Rate Limiting</H2>
          <P>
            AgentPort uses a <strong style={{ color: 'var(--text)' }}>sliding-window in-memory rate limiter</strong> scoped per API key. Each key has a <Code>rateLimitPerHour</Code> budget set at creation time.
          </P>
          <H3>How it works</H3>
          <P>
            The limiter stores a list of call timestamps for each key. On every request, it drops timestamps older than one hour, counts the remainder against the limit, then appends the current timestamp. This gives a true sliding window rather than a fixed-bucket approximation.
          </P>
          <H3>Response headers</H3>
          <Pre>{`X-RateLimit-Limit:     500        # your key's per-hour budget
X-RateLimit-Remaining: 497        # calls left in the current window
X-RateLimit-Reset:     1716048000 # Unix timestamp (seconds) when the window fully resets`}</Pre>
          <H3>Exceeded</H3>
          <Pre>{`HTTP 429 Too Many Requests
X-RateLimit-Limit:     500
X-RateLimit-Remaining: 0
X-RateLimit-Reset:     1716048000

{ "error": "Rate limit exceeded" }`}</Pre>
          <Callout type="note">
            The in-memory store resets on gateway restart. On Vercel (serverless), each cold start resets counters. For hard rate-limit enforcement in serverless environments, replace the store with Redis or Upstash.
          </Callout>

          {/* ══ RECEIPTS ══════════════════════════════════ */}
          <H2 id="receipts-concept">Receipts</H2>
          <P>
            Every successful agent call produces a <strong style={{ color: 'var(--text)' }}>cryptographic receipt</strong> — a tamper-evident proof of the call&apos;s content, timing, and identity. Receipts are returned in the <Code>X-AgentPort-Receipt</Code> response header as a base64url-encoded JSON object.
          </P>

          <H3>Receipt schema</H3>
          <Pre>{`{
  "v":            "1",             // receipt version
  "callId":       "uuid-v4",       // unique call identifier
  "agentId":      "a1b2c3d4",      // 8-char agent ID
  "timestamp":    1716048000000,   // Unix ms when call was processed
  "requestHash":  "sha256hex...",  // sha256 of the raw JSON request body
  "responseHash": "sha256hex...",  // sha256 of the upstream response body
  "receiptHash":  "sha256hex..."   // binding hash — see algorithm below
}`}</Pre>

          <H3>Receipt algorithm</H3>
          <P>The <Code>receiptHash</Code> is computed as:</P>
          <Pre>{`receiptHash = sha256(
  callId + ":" + agentId + ":" + timestamp + ":" + requestHash + ":" + responseHash
)`}</Pre>
          <P>
            All five fields are concatenated with <Code>:</Code> separators. The timestamp is the raw Unix millisecond integer (no formatting). Hashes are lowercase hex strings. Changing any field — even one byte of the request or response — produces a different <Code>receiptHash</Code>.
          </P>

          <H3>Independent verification</H3>
          <P>You can verify any receipt without trusting the gateway:</P>
          <Pre>{`// TypeScript
import { createHash } from 'crypto'
import { Buffer } from 'buffer'

function verifyReceipt(encoded: string): boolean {
  const r = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'))
  const expected = createHash('sha256')
    .update(\`\${r.callId}:\${r.agentId}:\${r.timestamp}:\${r.requestHash}:\${r.responseHash}\`)
    .digest('hex')
  return expected === r.receiptHash
}`}</Pre>
          <Pre>{`# Python
import hashlib, base64, json

def verify_receipt(encoded: str) -> bool:
    r = json.loads(base64.urlsafe_b64decode(encoded + "=="))
    preimage = f"{r['callId']}:{r['agentId']}:{r['timestamp']}:{r['requestHash']}:{r['responseHash']}"
    expected = hashlib.sha256(preimage.encode()).hexdigest()
    return expected == r['receiptHash']`}</Pre>

          <H3>Decoding the header</H3>
          <Pre>{`# The receipt is in the X-AgentPort-Receipt response header
RECEIPT=$(curl -si ... | grep -i "x-agentport-receipt" | awk '{print $2}')

# Decode it
echo $RECEIPT | python3 -c "
import sys, base64, json
raw = sys.stdin.read().strip()
data = json.loads(base64.urlsafe_b64decode(raw + '=='))
print(json.dumps(data, indent=2))
"`}</Pre>

          {/* ══ PAYMENTS ══════════════════════════════════ */}
          <H2 id="payments">Payments</H2>
          <P>AgentPort implements three progressive payment modes. Operators select the mode per-agent at registration time.</P>
          <div className="card" style={{ overflow: 'hidden', marginBottom: 24 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--surface)' }}>
                  {['Mode', 'Status', 'Auth header', 'Use case'].map(h => (
                    <th key={h} style={{ padding: '10px 16px', color: 'var(--muted)', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.07em', textAlign: 'left', borderBottom: '1px solid var(--border)' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  ['free',     'Live',    'badge-green',  'None required',              'Public demos, open APIs'],
                  ['per_call', 'Live',    'badge-green',  'x-api-key: ap_...',          'Private or partner access'],
                  ['x402',  'Live',    'badge-green',  'x-payment-tx: 0x...',     'Trustless micropayments'],
                  ['agnp',  'Live',    'badge-green',  'AGNP token on Base',      'Native ecosystem payments'],
                  ['usdc',  'Live',    'badge-green',  'USDC on Base via x402',   'Stable settlement'],
                ].map(([mode, status, cls, auth, use]) => (
                  <tr key={mode} style={{ borderBottom: '1px solid rgba(39,39,32,0.6)' }}>
                    <td style={{ padding: '12px 16px' }}><code style={{ color: 'var(--amber)', fontFamily: 'var(--font-mono, ui-monospace)', fontSize: 12.5, background: 'var(--amber-dim)', padding: '2px 7px', borderRadius: 5 }}>{mode}</code></td>
                    <td style={{ padding: '12px 16px' }}><span className={`badge ${cls}`} style={{ fontSize: 10 }}>{status}</span></td>
                    <td style={{ padding: '12px 16px', fontFamily: 'var(--font-mono, ui-monospace)', fontSize: 12, color: 'var(--text-dim)' }}>{auth}</td>
                    <td style={{ padding: '12px 16px', color: 'var(--muted)', fontSize: 13 }}>{use}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <H3>402 Payment Required flow</H3>
          <P>When a caller hits a non-free agent without valid auth, the gateway returns HTTP 402:</P>
          <Pre>{`HTTP/1.1 402 Payment Required
X-Payment-Required:  true
X-Price:             0.01 AGNP
X-Payment-Methods:   api-key,x402
X-Payment-Address:   0x95ccfd2b81a9667b0cc979992632f98fc853eba3
X-Payment-Token:     0x95ccfd2b81a9667b0cc979992632f98fc853eba3
X-Payment-Chain:     base

{
  "error": "Payment required",
  "pricing": {
    "mode": "per_call",
    "pricePerCall": "0.01",
    "currency": "AGNP",
    "methods": ["api-key", "x402"],
    "paymentAddress": "0x...",
    "tokenContract": "0x95ccfd2b81a9667b0cc979992632f98fc853eba3",
    "chain": "base",
    "chainId": 8453
  }
}`}</Pre>
          <P>
            The caller can then send a AGNP transfer on Base and retry with the transaction hash in the <Code>x-payment-tx</Code> header. The gateway verifies the transaction on-chain before proxying the call.
          </P>

          {/* ══ PUBLIC API ════════════════════════════════ */}
          <H2 id="public-api">Public API</H2>
          <P>These endpoints do not require authentication.</P>

          <H3 id="run-agent">Run an agent</H3>
          <Endpoint method="POST" path="/v1/agents/:agentId/run" />
          <P>Proxies a call to the upstream Hermes instance. Returns the agent&apos;s response plus receipt headers.</P>
          <H4>Headers</H4>
          <ParamTable rows={[
            ['x-api-key',    'string', 'conditional', 'Required for agents with pricingMode ≠ free. Format: ap_...'],
            ['x-payment-tx', 'string', 'conditional', 'x402: on-chain transaction hash of a AGNP transfer to the operator wallet.'],
            ['Content-Type', 'string', 'yes',         'Must be application/json.'],
          ]} />
          <H4>Body</H4>
          <P>Forwarded verbatim to the Hermes agent. Typically:</P>
          <Pre>{`{
  "messages": [
    { "role": "user",      "content": "What is the price of ETH?" },
    { "role": "assistant", "content": "..." },   // optional — for multi-turn
    { "role": "user",      "content": "And BTC?" }
  ]
}`}</Pre>
          <H4>Success response</H4>
          <Pre>{`HTTP/1.1 200 OK
X-AgentPort-Receipt:      eyJ2IjoiMSIsImNhbGxJZCI...
X-AgentPort-Call-Id:      a3f9b1c2-fd1e-4df2-930b-1a2b3c4d5e6f
X-AgentPort-Duration-Ms:  284
X-RateLimit-Limit:        500
X-RateLimit-Remaining:    497
X-RateLimit-Reset:        1716048000

// Body is the raw Hermes response, passed through unchanged`}</Pre>
          <H4>Error responses</H4>
          <Pre>{`404  { "error": "Agent not found" }
402  { "error": "Payment required", "pricing": { ... } }
429  { "error": "Rate limit exceeded" }
502  Upstream Hermes call failed (gateway-level error)`}</Pre>

          <H3 id="list-agents">List public agents</H3>
          <Endpoint method="GET" path="/v1/agents" />
          <P>Returns all agents where <Code>is_public = 1</Code>, ordered by registration date descending.</P>
          <Pre>{`GET /v1/agents

{
  "agents": [
    {
      "id":            "a1b2c3d4",
      "name":          "My Analyst",
      "description":   "Financial data analyst",
      "pricing_mode":  "per_call",
      "price_per_call":"0.01",
      "created_at":    1716048000000
    }
  ]
}`}</Pre>

          <H3 id="list-receipts">List receipts for an agent</H3>
          <Endpoint method="GET" path="/v1/agents/:agentId/receipts" />
          <P>Returns paginated call records for a given agent. No auth required — public call history.</P>
          <H4>Query params</H4>
          <ParamTable rows={[
            ['limit', 'number', 'no', 'Max records to return. Default 20, maximum 100.'],
            ['page',  'number', 'no', 'Page number (1-indexed). Default 1.'],
          ]} />
          <Pre>{`GET /v1/agents/a1b2c3d4/receipts?limit=20&page=1

{
  "receipts": [
    {
      "id":            "uuid",
      "receipt_hash":  "sha256hex...",
      "request_hash":  "sha256hex...",
      "response_hash": "sha256hex...",
      "status_code":   200,
      "duration_ms":   284,
      "created_at":    1716048000000
    }
  ],
  "total": 142,
  "page":  1,
  "limit": 20
}`}</Pre>

          <H3 id="verify-receipt">Verify a receipt</H3>
          <Endpoint method="POST" path="/v1/receipts/verify" />
          <P>Verifies the integrity of any receipt returned by the gateway. Checks both the hash chain and the database record.</P>
          <H4>Body</H4>
          <ParamTable rows={[
            ['receipt', 'string', 'yes', 'Base64url-encoded receipt string from the X-AgentPort-Receipt header.'],
          ]} />
          <Pre>{`POST /v1/receipts/verify
Content-Type: application/json

{ "receipt": "eyJ2IjoiMSIsImNhbGxJZCI6..." }

// Response
{
  "valid": true,
  "receipt": {
    "v":            "1",
    "callId":       "a3f9b1c2-...",
    "agentId":      "a1b2c3d4",
    "timestamp":    1716048000000,
    "requestHash":  "3f8a2b9c...",
    "responseHash": "9c2e5d8b...",
    "receiptHash":  "1a4b7e2c..."
  },
  "onChain": {
    "found":      true,
    "callId":     "a3f9b1c2-...",
    "statusCode": 200,
    "durationMs": 284,
    "timestamp":  1716048000000
  }
}

// Invalid receipt
{ "valid": false, "receipt": { ... }, "onChain": { "found": false } }`}</Pre>

          <H3 id="health">Health check</H3>
          <Endpoint method="GET" path="/health" />
          <Pre>{`GET /health

{ "status": "ok", "version": "0.1.0", "name": "AgentPort" }`}</Pre>

          {/* ══ ADMIN API ═════════════════════════════════ */}
          <H2 id="admin-api">Admin API</H2>
          <P>All admin endpoints require <Code>x-admin-secret: {'{'}your-secret{'}'}</Code>.</P>

          <H3 id="admin-register">Register an agent</H3>
          <Endpoint method="POST" path="/admin/agents" />
          <H4>Body</H4>
          <ParamTable rows={[
            ['name',          'string',  'yes', 'Display name. Must be non-empty.'],
            ['hermesUrl',     'string',  'yes', 'Base URL of the upstream Hermes instance (no trailing slash).'],
            ['hermesPath',    'string',  'no',  'Request path on the Hermes instance. Default: /api/chat.'],
            ['description',   'string',  'no',  'Human-readable description. Shown in the registry.'],
            ['isPublic',      'boolean', 'no',  'Whether to list in the public registry. Default: false.'],
            ['pricingMode',   'string',  'no',  '"free" or "per_call". Default: "free".'],
            ['pricePerCall',  'string',  'no',  'AGNP amount per call (decimal string). Required when pricingMode = "per_call".'],
          ]} />
          <Pre>{`POST /admin/agents
x-admin-secret: <secret>

{
  "name":          "My Analyst",
  "hermesUrl":     "https://my-hermes.up.railway.app",
  "hermesPath":    "/api/chat",
  "description":   "A helpful financial analyst",
  "isPublic":      true,
  "pricingMode":   "per_call",
  "pricePerCall":  "0.01"
}

// 201 Created
{
  "agentId":  "a1b2c3d4",
  "name":     "My Analyst",
  "endpoint": "/v1/agents/a1b2c3d4/run"
}`}</Pre>

          <H3 id="admin-list">List all agents</H3>
          <Endpoint method="GET" path="/admin/agents" />
          <P>Returns all registered agents (public and private), ordered by creation date descending.</P>
          <Pre>{`GET /admin/agents
x-admin-secret: <secret>

{
  "agents": [
    {
      "id":             "a1b2c3d4",
      "name":           "My Analyst",
      "hermes_url":     "https://my-hermes.up.railway.app",
      "hermes_path":    "/api/chat",
      "description":    "...",
      "is_public":      1,
      "pricing_mode":   "per_call",
      "price_per_call": "0.01",
      "created_at":     1716048000000
    }
  ]
}`}</Pre>

          <H3 id="admin-update">Update an agent</H3>
          <Endpoint method="PATCH" path="/admin/agents/:agentId" />
          <P>Partial update — only fields present in the body are changed.</P>
          <H4>Body (all fields optional)</H4>
          <ParamTable rows={[
            ['name',         'string',  'no', 'New display name.'],
            ['hermesUrl',    'string',  'no', 'New upstream URL.'],
            ['hermesPath',   'string',  'no', 'New upstream path.'],
            ['description',  'string',  'no', 'New description.'],
            ['isPublic',     'boolean', 'no', 'Toggle public visibility.'],
            ['pricingMode',  'string',  'no', '"free" or "per_call".'],
            ['pricePerCall', 'string',  'no', 'New price (decimal string).'],
          ]} />
          <Pre>{`PATCH /admin/agents/a1b2c3d4
x-admin-secret: <secret>

{ "pricePerCall": "0.05", "description": "Updated description" }

// 200 OK
{ "updated": true }`}</Pre>

          <H3 id="admin-delete">Delete an agent</H3>
          <Endpoint method="DELETE" path="/admin/agents/:agentId" />
          <P>Permanently deletes the agent and all its API keys. This cannot be undone.</P>
          <Pre>{`DELETE /admin/agents/a1b2c3d4
x-admin-secret: <secret>

// 200 OK
{ "deleted": true }`}</Pre>

          <H3 id="admin-key-create">Issue an API key</H3>
          <Endpoint method="POST" path="/admin/agents/:agentId/keys" />
          <P>Creates a new API key scoped to the given agent. The key is returned once — store it securely.</P>
          <H4>Body</H4>
          <ParamTable rows={[
            ['label',             'string', 'no',  'Human label for this key (e.g. "production", "user-42").'],
            ['rateLimitPerHour',  'number', 'no',  'Max calls per hour for this key. Default: 100.'],
          ]} />
          <Pre>{`POST /admin/agents/a1b2c3d4/keys
x-admin-secret: <secret>

{ "label": "partner-1", "rateLimitPerHour": 500 }

// 201 Created
{
  "key":              "ap_ojE8S1SzH6i_rrnef7vQ-gmeR-MTd8i8xxxxxxxxxx",
  "agentId":          "a1b2c3d4",
  "label":            "partner-1",
  "rateLimitPerHour": 500
}`}</Pre>
          <Callout type="warning">
            The full key value is only returned once, at creation. It is stored as plaintext in the database (no hashing), so protect your database accordingly.
          </Callout>

          <H3 id="admin-key-list">List keys for an agent</H3>
          <Endpoint method="GET" path="/admin/agents/:agentId/keys" />
          <Pre>{`GET /admin/agents/a1b2c3d4/keys
x-admin-secret: <secret>

{
  "keys": [
    {
      "key":              "ap_ojE8S1SzH6i_...",
      "label":            "partner-1",
      "rate_limit_per_hour": 500,
      "is_active":        1,
      "created_at":       1716048000000
    }
  ]
}`}</Pre>

          <H3 id="admin-key-revoke">Revoke a key</H3>
          <Endpoint method="DELETE" path="/admin/keys/:key" />
          <P>Soft-deletes the key by setting <Code>is_active = 0</Code>. The key stops working immediately on the next request. The record is retained in the database for audit purposes.</P>
          <Pre>{`DELETE /admin/keys/ap_ojE8S1SzH6i_rrnef7vQ-gmeR-MTd8i8xxxxxxxxxx
x-admin-secret: <secret>

// 200 OK
{ "revoked": true }`}</Pre>

          <H3 id="admin-stats">Gateway stats</H3>
          <Endpoint method="GET" path="/admin/stats" />
          <P>Returns aggregate metrics and the most recent 50 calls.</P>
          <Pre>{`GET /admin/stats
x-admin-secret: <secret>

{
  "totalCalls":    1042,
  "totalAgents":   3,
  "totalKeys":     7,
  "successCalls":  1038,
  "successRate":   99,           // percentage, 0–100
  "avgDurationMs": 284,
  "recentCalls": [
    {
      "id":            "uuid",
      "agent_id":      "a1b2c3d4",
      "status_code":   200,
      "duration_ms":   284,
      "receipt_hash":  "sha256hex...",
      "created_at":    1716048000000
    }
  ],
  "callsByAgent": [
    { "agent_id": "a1b2c3d4", "total": 1042, "avg_ms": 284 }
  ]
}`}</Pre>

          {/* ══ ERRORS ════════════════════════════════════ */}
          <H2 id="errors">Error Reference</H2>
          <div style={{ border: '1px solid var(--border)', borderRadius: 8, overflow: 'hidden', marginBottom: 20 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ background: 'var(--surface)' }}>
                  {['HTTP', 'Code', 'When'].map(h => (
                    <th key={h} style={{ padding: '9px 14px', color: 'var(--muted)', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.07em', textAlign: 'left', borderBottom: '1px solid var(--border)' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  ['400', 'Bad Request',          'Missing required fields, malformed JSON, or invalid receipt encoding.'],
                  ['401', 'Unauthorized',          'Missing or incorrect x-admin-secret on an admin route.'],
                  ['402', 'Payment Required',      'Agent requires payment; no valid x-api-key or x-payment-tx provided.'],
                  ['404', 'Not Found',             'Agent ID does not exist in the database.'],
                  ['429', 'Too Many Requests',     'API key has exceeded its rateLimitPerHour budget.'],
                  ['500', 'Internal Server Error', 'Unexpected gateway error. Check gateway logs.'],
                  ['502', 'Bad Gateway',           'The upstream Hermes instance returned an error or was unreachable.'],
                ].map(([code, label, when]) => (
                  <tr key={code} style={{ borderBottom: '1px solid rgba(39,39,32,0.6)' }}>
                    <td style={{ padding: '10px 14px' }}><span className={`badge ${Number(code) >= 500 ? 'badge-red' : Number(code) >= 400 ? 'badge-yellow' : 'badge-gray'}`} style={{ fontSize: 11, fontFamily: 'var(--font-mono, ui-monospace)' }}>{code}</span></td>
                    <td style={{ padding: '10px 14px', color: 'var(--text)', fontWeight: 500 }}>{label}</td>
                    <td style={{ padding: '10px 14px', color: 'var(--text-dim)', lineHeight: 1.55 }}>{when}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <P>All error responses follow the same shape:</P>
          <Pre>{`{ "error": "Human-readable error message" }`}</Pre>

          {/* ══ SDK EXAMPLES ══════════════════════════════ */}
          <H2 id="sdk">SDK Examples</H2>

          <H3>TypeScript / Node.js</H3>
          <Pre>{`const GATEWAY = 'https://your-gateway.vercel.app'
const API_KEY  = 'ap_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx'
const AGENT_ID = 'a1b2c3d4'

async function callAgent(message: string) {
  const res = await fetch(\`\${GATEWAY}/v1/agents/\${AGENT_ID}/run\`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': API_KEY,
    },
    body: JSON.stringify({
      messages: [{ role: 'user', content: message }],
    }),
  })

  if (!res.ok) {
    if (res.status === 429) throw new Error('Rate limit exceeded')
    if (res.status === 402) throw new Error('Payment required')
    throw new Error(\`Agent error: \${res.status}\`)
  }

  const receipt = res.headers.get('x-agentport-receipt')
  const durationMs = res.headers.get('x-agentport-duration-ms')
  const remaining  = res.headers.get('x-ratelimit-remaining')

  const body = await res.json()
  return { body, receipt, durationMs, remaining }
}

// Verify a receipt locally (no gateway trust required)
import { createHash } from 'crypto'

function verifyReceipt(encoded: string): boolean {
  const r = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'))
  const hash = createHash('sha256')
    .update(\`\${r.callId}:\${r.agentId}:\${r.timestamp}:\${r.requestHash}:\${r.responseHash}\`)
    .digest('hex')
  return hash === r.receiptHash
}`}</Pre>

          <H3>Python</H3>
          <Pre>{`import requests, hashlib, base64, json

GATEWAY  = "https://your-gateway.vercel.app"
API_KEY  = "ap_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
AGENT_ID = "a1b2c3d4"

def call_agent(message: str) -> dict:
    res = requests.post(
        f"{GATEWAY}/v1/agents/{AGENT_ID}/run",
        headers={
            "Content-Type": "application/json",
            "x-api-key": API_KEY,
        },
        json={"messages": [{"role": "user", "content": message}]},
    )

    if res.status_code == 429:
        raise RuntimeError("Rate limit exceeded")
    if res.status_code == 402:
        raise RuntimeError(f"Payment required: {res.json()}")
    res.raise_for_status()

    receipt     = res.headers.get("x-agentport-receipt")
    duration_ms = res.headers.get("x-agentport-duration-ms")
    remaining   = res.headers.get("x-ratelimit-remaining")

    return {
        "body":        res.json(),
        "receipt":     receipt,
        "duration_ms": duration_ms,
        "remaining":   remaining,
    }

def verify_receipt(encoded: str) -> bool:
    r = json.loads(base64.urlsafe_b64decode(encoded + "=="))
    preimage = f"{r['callId']}:{r['agentId']}:{r['timestamp']}:{r['requestHash']}:{r['responseHash']}"
    expected = hashlib.sha256(preimage.encode()).hexdigest()
    return expected == r["receiptHash"]

# Usage
result = call_agent("What is the price of ETH?")
print(result["body"])
print("Receipt valid:", verify_receipt(result["receipt"]))`}</Pre>

          <H3>cURL one-liner</H3>
          <Pre>{`# Full round-trip: call + verify receipt
RECEIPT=$(curl -si \\
  -X POST ${GATEWAY}/v1/agents/a1b2c3d4/run \\
  -H "x-api-key: ap_xxx" \\
  -H "Content-Type: application/json" \\
  -d '{"messages":[{"role":"user","content":"Hello"}]}' \\
  | grep -i "x-agentport-receipt:" | awk '{print $2}' | tr -d '\\r')

# Verify the receipt
curl -X POST ${GATEWAY}/v1/receipts/verify \\
  -H "Content-Type: application/json" \\
  -d "{\\"receipt\\":\\"$RECEIPT\\"}" | python3 -m json.tool`}</Pre>

          {/* CTA */}
          <div className="cta-box" style={{ marginTop: 60 }}>
            <div className="cta-box-inner" style={{ padding: '40px 44px' }}>
              <h3 style={{ fontSize: 22, fontWeight: 800, letterSpacing: '-0.035em', marginBottom: 10 }}>
                Ready to deploy?
              </h3>
              <p style={{ fontSize: 14, color: 'var(--text-dim)', marginBottom: 24 }}>
                Clone the repo, set your env vars, deploy the gateway. First agent call in under five minutes.
              </p>
              <div style={{ display: 'flex', gap: 12 }}>
                <a href="https://github.com" className="btn btn-primary">View on GitHub</a>
                <Link href="/dashboard" className="btn btn-outline">Open Dashboard</Link>
              </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  )
}
