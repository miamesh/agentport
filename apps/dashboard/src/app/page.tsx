import { api } from '@/lib/api'

function StatCard({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="card" style={{ padding: '20px 24px' }}>
      <div style={{ color: 'var(--text-dim)', fontSize: 12, marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
        {label}
      </div>
      <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--text)', lineHeight: 1 }}>
        {value}
      </div>
      {sub && <div style={{ color: 'var(--muted)', fontSize: 12, marginTop: 6 }}>{sub}</div>}
    </div>
  )
}

function StatusBadge({ code }: { code: number }) {
  const ok = code >= 200 && code < 300
  return (
    <span className={`badge ${ok ? 'badge-green' : 'badge-red'}`}>{code}</span>
  )
}

function relativeTime(ts: number) {
  const diff = Date.now() - ts
  if (diff < 60_000) return `${Math.floor(diff / 1000)}s ago`
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`
  return `${Math.floor(diff / 3_600_000)}h ago`
}

export default async function OverviewPage() {
  let stats
  try {
    stats = await api.stats()
  } catch {
    const gatewayUrl = process.env.GATEWAY_URL || 'http://localhost:4000'
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>Overview</h1>
          <p style={{ color: 'var(--text-dim)', fontSize: 13 }}>
            Hermes lets you run the agent. AgentPort lets the world call it.
          </p>
        </div>

        <div className="card" style={{ padding: '32px 36px', borderColor: 'rgba(0,232,122,0.2)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--red)', flexShrink: 0 }} />
            <span style={{ fontWeight: 600, fontSize: 15 }}>Gateway not connected</span>
          </div>
          <p style={{ color: 'var(--text-dim)', fontSize: 14, lineHeight: 1.7, marginBottom: 28, maxWidth: 560 }}>
            The dashboard is running but cannot reach the AgentPort gateway at{' '}
            <code style={{ color: 'var(--green)', background: 'var(--green-dim)', padding: '2px 6px', borderRadius: 4, fontSize: 12 }}>{gatewayUrl}</code>.
            {' '}Deploy the gateway and set <code style={{ color: 'var(--green)', background: 'var(--green-dim)', padding: '2px 6px', borderRadius: 4, fontSize: 12 }}>GATEWAY_URL</code> to get started.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ fontSize: 12, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>Quick start</div>
            {[
              { step: '1', label: 'Clone the repo', code: 'git clone https://github.com/your-org/agentport' },
              { step: '2', label: 'Deploy the gateway (Railway / Render / Docker)', code: 'cd apps/gateway && cp .env.example .env' },
              { step: '3', label: 'Set GATEWAY_URL + ADMIN_SECRET on this project', code: 'vercel env add GATEWAY_URL production' },
            ].map(({ step, label, code }) => (
              <div key={step} style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
                <div style={{ width: 24, height: 24, borderRadius: '50%', background: 'var(--surface2)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, color: 'var(--green)', fontWeight: 700, flexShrink: 0, marginTop: 2 }}>{step}</div>
                <div>
                  <div style={{ fontSize: 13, color: 'var(--text)', marginBottom: 4 }}>{label}</div>
                  <code style={{ fontSize: 11, color: 'var(--text-dim)', background: 'var(--surface2)', padding: '4px 8px', borderRadius: 4, display: 'inline-block' }}>{code}</code>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
      <div>
        <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>Overview</h1>
        <p style={{ color: 'var(--text-dim)', fontSize: 13 }}>
          Hermes lets you run the agent. AgentPort lets the world call it.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
        <StatCard label="Total Calls" value={stats.totalCalls.toLocaleString()} />
        <StatCard label="Active Agents" value={stats.totalAgents} />
        <StatCard label="Active Keys" value={stats.totalKeys} />
        <StatCard label="Success Rate" value={`${stats.successRate}%`} sub={`${stats.successCalls} successful`} />
        <StatCard label="Avg Duration" value={`${stats.avgDurationMs}ms`} />
      </div>

      <div className="card" style={{ padding: '20px 24px' }}>
        <h2 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16, color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
          Recent Calls
        </h2>
        {stats.recentCalls.length === 0 ? (
          <div style={{ color: 'var(--muted)', padding: '20px 0', textAlign: 'center' }}>
            No calls yet. Register an agent and start sending requests.
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                {['Agent', 'Status', 'Duration', 'Receipt Hash', 'Time'].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '6px 12px', color: 'var(--muted)', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {stats.recentCalls.map((call) => (
                <tr key={call.id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '10px 12px', color: 'var(--green)', fontWeight: 500 }}>
                    {call.agent_id}
                  </td>
                  <td style={{ padding: '10px 12px' }}>
                    <StatusBadge code={call.status_code} />
                  </td>
                  <td style={{ padding: '10px 12px', color: 'var(--text-dim)' }}>
                    {call.duration_ms}ms
                  </td>
                  <td style={{ padding: '10px 12px', color: 'var(--muted)', fontFamily: 'monospace', fontSize: 12 }}>
                    <span className="truncate-hash">{call.receipt_hash.slice(0, 16)}…</span>
                  </td>
                  <td style={{ padding: '10px 12px', color: 'var(--muted)', fontSize: 12 }}>
                    {relativeTime(call.created_at)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {stats.callsByAgent.length > 0 && (
        <div className="card" style={{ padding: '20px 24px' }}>
          <h2 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16, color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Calls by Agent
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {stats.callsByAgent.map((row) => {
              const pct = stats.totalCalls > 0 ? (row.total / stats.totalCalls) * 100 : 0
              return (
                <div key={row.agent_id}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ color: 'var(--green)' }}>{row.agent_id}</span>
                    <span style={{ color: 'var(--text-dim)' }}>{row.total} calls · {Math.round(row.avg_ms)}ms avg</span>
                  </div>
                  <div style={{ height: 4, background: 'var(--border)', borderRadius: 2 }}>
                    <div style={{ height: '100%', width: `${pct}%`, background: 'var(--green)', borderRadius: 2 }} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
