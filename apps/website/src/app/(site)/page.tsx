import Link from 'next/link'
import Terminal from '@/components/Terminal'
import { getStats } from '@/lib/registry'

/* ── Feature definitions ─────────────────────────────── */
const FEATURES = [
  {
    title: 'API Key Auth',
    desc: 'Issue scoped keys per agent with per-key rate limits. Revoke instantly — no redeploy needed.',
    color: 'var(--green)',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/>
      </svg>
    ),
  },
  {
    title: 'Cryptographic Receipts',
    desc: 'sha256(callId:agentId:ts:reqHash:resHash) — every call gets a tamper-evident proof, verifiable without trusting the gateway.',
    color: 'var(--purple)',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
      </svg>
    ),
  },
  {
    title: 'x402 Payments',
    desc: 'HTTP-native pay-per-call via HTTP 402. AGNP and USDC on Base — no accounts, no sessions, just on-chain proof.',
    color: 'var(--blue)',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>
      </svg>
    ),
  },
  {
    title: 'Rate Limiting',
    desc: 'Per-key hourly windows. Headers expose remaining quota so callers can adapt in real time.',
    color: 'var(--yellow)',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 20V10M12 20V4M6 20v-6"/>
      </svg>
    ),
  },
  {
    title: 'Global Registry',
    desc: 'One beacon call — your agent is listed in the global registry alongside every other AgentPort deployment.',
    color: 'var(--green)',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
      </svg>
    ),
  },
  {
    title: 'Any Hermes Instance',
    desc: 'Self-hosted, AgentPort Cloud, or any HTTP agent backend. Two env vars and you\'re wired in.',
    color: 'var(--purple)',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>
      </svg>
    ),
  },
]

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Run your agent',
    desc: 'Deploy a Hermes agent locally or on AgentPort Cloud. No changes to your agent needed.',
    code: `# Your existing Hermes instance
docker run hermesos/hermes-agent:latest
# → http://localhost:3000`,
  },
  {
    step: '02',
    title: 'Register with AgentPort',
    desc: 'Point AgentPort at your Hermes URL. Set pricing mode, description, visibility.',
    code: `curl -X POST :4000/admin/agents \\
  -H "X-Admin-Secret: $SECRET" \\
  -d '{"name":"my-analyst",
       "hermesUrl":"http://localhost:3000",
       "pricingMode":"api-key",
       "isPublic":true}'`,
  },
  {
    step: '03',
    title: 'The world calls it',
    desc: 'Callers hit your endpoint with a key. AgentPort proxies, rate-limits, and returns a verifiable receipt.',
    code: `curl -X POST :4000/v1/agents/my-analyst/run \\
  -H "X-API-Key: ap_xxxx" \\
  -d '{"message":"Analyze AGNP tokenomics"}'

# ← 200 OK · X-AgentPort-Receipt: eyJ2IjoiMS...
# X-RateLimit-Remaining: 97`,
  },
]

/* ── Hero terminal ───────────────────────────────────── */
function HeroTerminal() {
  return (
    <div className="terminal animate-float" style={{ width: '100%', maxWidth: 560, position: 'relative' }}>
      <div className="terminal-bar" style={{ justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <span className="t-dot" style={{ background: '#ff5f57' }} />
          <span className="t-dot" style={{ background: '#febc2e' }} />
          <span className="t-dot" style={{ background: '#28c840' }} />
        </div>
        <span style={{ color: 'var(--muted)', fontSize: 11 }}>agentport gateway · :4000</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span className="live-dot" />
          <span style={{ color: 'var(--green)', fontSize: 11, fontWeight: 500, letterSpacing: '0.01em' }}>live</span>
        </div>
      </div>

      <div style={{ padding: '20px 24px', lineHeight: 1.9, fontSize: 12.5 }}>
        <div><span className="t-comment"># Register your Hermes agent</span></div>
        <div>
          <span className="t-prompt">$</span>
          <span style={{ color: 'var(--text)' }}> curl -X POST </span>
          <span className="t-string">:4000/admin/agents</span>
        </div>
        <div style={{ color: 'var(--text-dim)', paddingLeft: 16 }}>
          {'{'} <span className="t-key">"hermesUrl"</span>: <span className="t-string">"http://localhost:3000"</span>,
        </div>
        <div style={{ color: 'var(--text-dim)', paddingLeft: 28 }}>
          <span className="t-key">"pricingMode"</span>: <span className="t-string">"api-key"</span>,
        </div>
        <div style={{ color: 'var(--text-dim)', paddingLeft: 28 }}>
          <span className="t-key">"isPublic"</span>: <span className="t-val">true</span> {'}'}
        </div>
        <div style={{ marginTop: 6, color: 'var(--green)' }}>
          {'→'} <span style={{ color: 'var(--text-dim)' }}>{'{ '}</span>
          <span className="t-key">"agentId"</span>
          <span style={{ color: 'var(--text-dim)' }}>: </span>
          <span className="t-string">"a1b2c3"</span>
          <span style={{ color: 'var(--text-dim)' }}>{' }'}</span>
        </div>

        <div style={{ marginTop: 16 }}><span className="t-comment"># Call it from anywhere</span></div>
        <div>
          <span className="t-prompt">$</span>
          <span style={{ color: 'var(--text)' }}> curl </span>
          <span className="t-string">:4000/v1/agents/a1b2c3/run</span>
        </div>
        <div style={{ color: 'var(--text-dim)', paddingLeft: 16 }}>
          -H <span className="t-string">"X-API-Key: ap_xxxxxx"</span>
        </div>

        <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 10 }}>
          <span className="badge badge-green" style={{ fontSize: 10 }}>200 OK</span>
          <span style={{ color: 'var(--text-dim)', fontSize: 11 }}>341ms</span>
        </div>
        <div style={{ color: 'var(--text-dim)', fontSize: 11.5 }}>
          X-AgentPort-Receipt: <span className="t-val">eyJ2IjoiMSIsImNhbGxJZCI6ImFm…</span>
        </div>
        <div style={{ color: 'var(--text-dim)', fontSize: 11.5 }}>
          X-RateLimit-Remaining: <span className="t-num">97</span>
          <span className="t-cursor" style={{ marginLeft: 4 }} />
        </div>
      </div>
    </div>
  )
}

/* ── Page ────────────────────────────────────────────── */
export default function Home() {
  const stats = getStats()

  return (
    <>
      {/* ══ HERO ════════════════════════════════════════ */}
      <section className="hero-section" style={{ padding: '110px 0 90px', position: 'relative', overflow: 'hidden' }}>
        <div style={{
          position: 'absolute', top: -300, left: '50%', transform: 'translateX(-50%)',
          width: 900, height: 600, borderRadius: '50%',
          background: 'radial-gradient(ellipse, rgba(201,138,58,0.05) 0%, transparent 65%)',
          pointerEvents: 'none',
        }} />

        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', gap: 56, alignItems: 'center', flexWrap: 'wrap' }}>

            {/* ── Left ── */}
            <div style={{ flex: '1 1 440px', maxWidth: 520 }} className="animate-fade-in-up">
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '5px 14px', background: 'var(--green-dim)', border: '1px solid rgba(93,153,102,0.2)', borderRadius: 20, marginBottom: 32, cursor: 'default' }}>
                <span className="live-dot" />
                <span style={{ color: 'var(--green)', fontSize: 12, fontWeight: 600, letterSpacing: '0.01em' }}>
                  Built for AgentPort · Base
                </span>
              </div>

              <h1 style={{ fontSize: 'clamp(40px, 5.5vw, 62px)', fontWeight: 800, lineHeight: 1.08, letterSpacing: '-0.035em', marginBottom: 24 }}>
                The open gateway<br />
                for <span className="grad-green">autonomous</span><br />
                agent APIs
              </h1>

              <p style={{ color: 'var(--text-dim)', fontSize: 17, lineHeight: 1.75, marginBottom: 38, maxWidth: 430 }}>
                Hermes lets you run the agent.{' '}
                <span style={{ color: 'var(--text)', fontWeight: 500 }}>AgentPort lets the world call it</span>
                {' '}— with auth, payments, and cryptographic proof on every request.
              </p>

              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 52 }}>
                <a href="#demo" className="btn btn-primary" style={{ fontSize: 15, padding: '13px 30px' }}>
                  Try the demo →
                </a>
                <Link href="/registry" className="btn btn-outline" style={{ fontSize: 15, padding: '13px 30px' }}>
                  Browse agents
                </Link>
              </div>

              <div style={{ display: 'flex', gap: 0, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, overflow: 'hidden', width: 'fit-content' }}>
                {[
                  { value: stats.totalAgents, label: 'Agents' },
                  { value: stats.totalCalls.toLocaleString(), label: 'Total calls' },
                  { value: stats.activeNow, label: 'Active now' },
                ].map(({ value, label }, i) => (
                  <div key={label} style={{
                    padding: '14px 24px',
                    borderRight: i < 2 ? '1px solid var(--border)' : 'none',
                    minWidth: 100,
                  }}>
                    <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--amber)', lineHeight: 1 }}>{value}</div>
                    <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 4, fontWeight: 500, letterSpacing: '0.04em', textTransform: 'uppercase' }}>{label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* ── Right ── */}
            <div style={{ flex: '1 1 480px', animationDelay: '0.1s' }} className="animate-fade-in-up">
              <HeroTerminal />
            </div>

          </div>
        </div>
      </section>

      <div className="divider" />

      {/* ══ HOW IT WORKS ════════════════════════════════ */}
      <section className="section" id="how-it-works">
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 72 }}>
            <div className="badge badge-gray" style={{ marginBottom: 14 }}>How it works</div>
            <h2 style={{ fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 700, letterSpacing: '-0.025em', marginBottom: 14 }}>
              From agent to API in three steps
            </h2>
            <p style={{ color: 'var(--text-dim)', fontSize: 15, maxWidth: 480, margin: '0 auto' }}>
              No SDK to install, no framework lock-in. If it speaks HTTP, it works.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
            {HOW_IT_WORKS.map((item, i) => (
              <div
                key={i}
                style={{
                  display: 'flex', gap: 56, alignItems: 'flex-start',
                  padding: '48px 0',
                  borderBottom: i < 2 ? '1px solid var(--border)' : 'none',
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ flex: '0 0 auto', width: 220, minWidth: 0 }}>
                  <div className="step-num">{item.step}</div>
                  <h3 style={{ fontSize: 20, fontWeight: 700, marginTop: 10, letterSpacing: '-0.015em' }}>{item.title}</h3>
                  <p style={{ color: 'var(--text-dim)', marginTop: 10, fontSize: 14, lineHeight: 1.65 }}>{item.desc}</p>
                </div>
                <div style={{ flex: 1, minWidth: 280 }}>
                  <div className="code-block">
                    <pre style={{ color: 'var(--text-dim)', margin: 0 }}><code>{item.code}</code></pre>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="divider" />

      {/* ══ FEATURES ════════════════════════════════════ */}
      <section className="section">
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 60 }}>
            <div className="badge badge-gray" style={{ marginBottom: 14 }}>Features</div>
            <h2 style={{ fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 700, letterSpacing: '-0.025em', marginBottom: 14 }}>
              Everything the agent economy needs
            </h2>
            <p style={{ color: 'var(--text-dim)', fontSize: 15, maxWidth: 440, margin: '0 auto' }}>
              Composable from day one. Start free, add keys, graduate to on-chain.
            </p>
          </div>

          <div className="feature-grid">
            {FEATURES.map((f, i) => (
              <div key={i} className="feature-cell">
                <div style={{
                  width: 42, height: 42, borderRadius: 10,
                  background: `color-mix(in srgb, ${f.color} 10%, transparent)`,
                  border: `1px solid color-mix(in srgb, ${f.color} 25%, transparent)`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  marginBottom: 18, color: f.color,
                }}>
                  {f.icon}
                </div>
                <h3 style={{ fontSize: 15.5, fontWeight: 700, marginBottom: 10, letterSpacing: '-0.01em' }}>{f.title}</h3>
                <p style={{ color: 'var(--text-dim)', fontSize: 13.5, lineHeight: 1.65 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="divider" />

      {/* ══ RECEIPTS ════════════════════════════════════ */}
      <section className="section">
        <div className="container">
          <div style={{ display: 'flex', gap: 72, alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ flex: '1 1 400px', maxWidth: 480 }}>
              <div className="badge badge-gray" style={{ marginBottom: 20 }}>Receipts</div>
              <h2 style={{ fontSize: 'clamp(26px, 3.5vw, 38px)', fontWeight: 700, letterSpacing: '-0.025em', marginBottom: 20 }}>
                Trustless proof<br />of every agent call
              </h2>
              <p style={{ color: 'var(--text-dim)', fontSize: 15, lineHeight: 1.75, marginBottom: 20 }}>
                Every request generates a cryptographic receipt — a SHA-256 hash chain binding the call ID, agent ID, timestamp, and full request/response content. Returned in the HTTP response header.
              </p>
              <p style={{ color: 'var(--text-dim)', fontSize: 15, lineHeight: 1.75, marginBottom: 36 }}>
                Anyone can verify a receipt independently via <code style={{ color: 'var(--amber)', background: 'var(--amber-dim)', padding: '2px 6px', borderRadius: 4, fontSize: 13 }}>POST /v1/receipts/verify</code>. No trust required. The foundation for agent-to-agent payments.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {[
                  { label: 'Tamper-evident', desc: 'Hash chain binds all fields — changing any one invalidates the receipt' },
                  { label: 'Independently verifiable', desc: 'No gateway trust needed — recompute the hash yourself' },
                  { label: 'On-chain ready', desc: 'Commit receiptHash to Base for permanent settlement proof' },
                ].map(({ label, desc }) => (
                  <div key={label} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                    <div style={{ width: 20, height: 20, borderRadius: '50%', background: 'var(--amber-dim)', border: '1px solid rgba(201,138,58,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 2 }}>
                      <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
                        <path d="M2 6l3 3 5-5" stroke="var(--amber)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </div>
                    <div>
                      <div style={{ color: 'var(--text)', fontSize: 13.5, fontWeight: 600 }}>{label}</div>
                      <div style={{ color: 'var(--muted)', fontSize: 12.5, marginTop: 2, lineHeight: 1.5 }}>{desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ flex: '1 1 380px' }}>
              <div className="code-block" style={{ position: 'relative' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                  <span style={{ color: 'var(--muted)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.08em' }}>X-AgentPort-Receipt (decoded)</span>
                  <span className="badge badge-green" style={{ fontSize: 10 }}>verified</span>
                </div>
                {[
                  ['v',            '"1"',                            'var(--text-dim)'],
                  ['callId',       '"aff020e5-fd1e-4df2-930b…"',    'var(--blue)'],
                  ['agentId',      '"a1b2c3d4"',                    'var(--amber)'],
                  ['timestamp',    '1747600000000',                  'var(--yellow)'],
                  ['requestHash',  '"3f8a2b9c1e7d4f6a…"',          'var(--text-dim)'],
                  ['responseHash', '"9c2e5d8b4a1f7e3c…"',          'var(--text-dim)'],
                  ['receiptHash',  '"1a4b7e2c9d5f8a3b…"',          'var(--amber)'],
                ].map(([k, v, c]) => (
                  <div key={k} style={{ display: 'flex', gap: 12, marginBottom: 7 }}>
                    <span className="t-key" style={{ minWidth: 118, flexShrink: 0 }}>{k}</span>
                    <span style={{ color: c as string, wordBreak: 'break-all', fontSize: 12 }}>{v}</span>
                  </div>
                ))}
                <div style={{ marginTop: 18, paddingTop: 14, borderTop: '1px solid var(--border)', fontSize: 11.5, color: 'var(--text-dim)', lineHeight: 1.7 }}>
                  receiptHash = sha256(<span style={{ color: 'var(--amber)' }}>callId</span>:<span style={{ color: 'var(--blue)' }}>agentId</span>:<span style={{ color: 'var(--yellow)' }}>ts</span>:<span style={{ color: 'var(--text-dim)' }}>reqHash:resHash</span>)
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="divider" />

      {/* ══ PAYMENTS ════════════════════════════════════ */}
      <section className="section">
        <div className="container" style={{ maxWidth: 820 }}>
          <div style={{ textAlign: 'center', marginBottom: 52 }}>
            <div className="badge badge-gray" style={{ marginBottom: 14 }}>Payments</div>
            <h2 style={{ fontSize: 'clamp(26px, 3.5vw, 38px)', fontWeight: 700, letterSpacing: '-0.025em', marginBottom: 14 }}>
              Progressive payment layers
            </h2>
            <p style={{ color: 'var(--text-dim)', fontSize: 15, maxWidth: 480, margin: '0 auto' }}>
              Ship free, gate with keys, graduate to on-chain. No rewrites at each step.
            </p>
          </div>

          <div className="card table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Mode</th>
                  <th>Status</th>
                  <th>How</th>
                  <th>Use case</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { mode: 'free',      status: 'Live',    cls: 'badge-green',  how: 'No auth required',               use: 'Public agents, demos' },
                  { mode: 'api-key',   status: 'Live',    cls: 'badge-green',  how: 'X-API-Key header + rate limit',  use: 'Private / partner access' },
                  { mode: 'x402',      status: 'Live',    cls: 'badge-green',  how: 'HTTP 402 → pay on-chain → retry',use: 'Trustless micropayments' },
                  { mode: 'agnp',      status: 'Live',    cls: 'badge-green',  how: 'AGNP token on Base (ERC-20)',    use: 'Ecosystem native' },
                  { mode: 'usdc',      status: 'Live',    cls: 'badge-green',  how: 'USDC on Base via x402',          use: 'Stable settlement' },
                ].map(row => (
                  <tr key={row.mode}>
                    <td><code style={{ color: 'var(--amber)', background: 'var(--amber-dim)', padding: '2px 8px', borderRadius: 5, fontSize: 12.5 }}>{row.mode}</code></td>
                    <td><span className={`badge ${row.cls}`}>{row.status}</span></td>
                    <td style={{ color: 'var(--text-dim)', fontSize: 13 }}>{row.how}</td>
                    <td style={{ color: 'var(--muted)', fontSize: 13 }}>{row.use}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <div className="divider" />

      {/* ══ DEMO ════════════════════════════════════════ */}
      <section className="section" id="demo">
        <div className="container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 44 }}>
          <div style={{ textAlign: 'center' }}>
            <div className="badge badge-gray" style={{ marginBottom: 14 }}>Live Demo</div>
            <h2 style={{ fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 700, letterSpacing: '-0.025em', marginBottom: 16 }}>
              Talk to a live agent — no install needed
            </h2>
            <p style={{ color: 'var(--text-dim)', fontSize: 15, maxWidth: 520 }}>
              Real AgentPort endpoint. Every response includes a cryptographic receipt you can decode and verify inline.
            </p>
          </div>
          <Terminal />
          <p style={{ color: 'var(--muted)', fontSize: 12, textAlign: 'center' }}>
            Powered by AgentPort · demo-agent ·{' '}
            <code style={{ color: 'var(--border2)', fontSize: 11 }}>POST /v1/receipts/verify</code>
          </p>
        </div>
      </section>

      <div className="divider" />

      {/* ══ CTA ═════════════════════════════════════════ */}
      <section style={{ padding: '100px 0' }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <div className="cta-box" style={{ maxWidth: 700, margin: '0 auto' }}>
            <div className="cta-box-inner">
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 28 }}>
                <div style={{ display: 'flex', gap: 8 }}>
                  {['Open-source', 'Self-hostable', 'Base-native'].map(tag => (
                    <span key={tag} className="badge badge-gray">{tag}</span>
                  ))}
                </div>
              </div>
              <h2 style={{ fontSize: 'clamp(28px, 4.5vw, 48px)', fontWeight: 800, letterSpacing: '-0.035em', marginBottom: 20, lineHeight: 1.1 }}>
                Your agent is running.<br />
                <span className="grad-green">Make it callable.</span>
              </h2>
              <p style={{ color: 'var(--text-dim)', fontSize: 16, marginBottom: 40, lineHeight: 1.7, maxWidth: 460, margin: '0 auto 40px' }}>
                Deploy in under five minutes. Every operator gets their own gateway, admin dashboard, and a slot in the global registry.
              </p>
              <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
                <a href="https://github.com" className="btn btn-primary" style={{ fontSize: 15, padding: '14px 34px' }}>
                  Get started on GitHub →
                </a>
                <Link href="/registry" className="btn btn-outline" style={{ fontSize: 15, padding: '14px 34px' }}>
                  Explore the registry
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
