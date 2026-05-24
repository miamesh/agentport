import type { AgentRow } from '@/lib/api'

async function getPublicAgents(): Promise<AgentRow[]> {
  const url = `${process.env.GATEWAY_URL || 'http://localhost:4000'}/v1/agents`
  try {
    const res = await fetch(url, { next: { revalidate: 30 } })
    const data = await res.json()
    return data.agents ?? []
  } catch {
    return []
  }
}

const PRICING_COLORS: Record<string, string> = {
  free: 'badge-green',
  'api-key': 'badge-yellow',
  paid: 'badge-red',
}

export default async function ExplorerPage() {
  const agents = await getPublicAgents()

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div>
        <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>Public Explorer</h1>
        <p style={{ color: 'var(--text-dim)', fontSize: 13 }}>
          Publicly listed Hermes agents — callable via API key or x402 payment.
        </p>
      </div>

      {agents.length === 0 ? (
        <div className="card" style={{ padding: '60px 24px', textAlign: 'center' }}>
          <div style={{ color: 'var(--muted)', marginBottom: 12 }}>No public agents listed yet.</div>
          <div style={{ color: 'var(--muted)', fontSize: 12 }}>
            Register an agent and enable "List in public explorer" to appear here.
          </div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 16 }}>
          {agents.map((agent) => (
            <div key={agent.id} className="card" style={{ padding: 20 }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 10 }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>{agent.name}</div>
                  <div style={{ color: 'var(--muted)', fontSize: 11, marginTop: 2 }}>{agent.id}</div>
                </div>
                <span className={`badge ${PRICING_COLORS[agent.pricing_mode] ?? 'badge-gray'}`}>
                  {agent.pricing_mode}
                </span>
              </div>

              {agent.description && (
                <p style={{ color: 'var(--text-dim)', fontSize: 13, marginBottom: 14, lineHeight: 1.5 }}>
                  {agent.description}
                </p>
              )}

              <div style={{ background: 'var(--bg)', borderRadius: 6, padding: '10px 14px', fontFamily: 'monospace', fontSize: 12 }}>
                <div style={{ color: 'var(--muted)', marginBottom: 4 }}>Endpoint</div>
                <div style={{ color: 'var(--green)' }}>POST /v1/agents/{agent.id}/run</div>
              </div>

              {agent.pricing_mode === 'paid' && (
                <div style={{ marginTop: 10, color: 'var(--text-dim)', fontSize: 12 }}>
                  {agent.price_per_call} HERMESOS / call · x402 ready
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="card" style={{ padding: 24 }}>
        <h2 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16, color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
          Quick Start
        </h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <div style={{ color: 'var(--muted)', fontSize: 12, marginBottom: 8 }}>1. Call a free agent</div>
            <pre style={{ background: 'var(--bg)', borderRadius: 6, padding: '12px 16px', fontSize: 12, overflowX: 'auto', color: 'var(--text)' }}>{`curl -X POST https://your-gateway/v1/agents/<agentId>/run \\
  -H "Content-Type: application/json" \\
  -d '{"message": "What is the current ETH price?"}'`}</pre>
          </div>
          <div>
            <div style={{ color: 'var(--muted)', fontSize: 12, marginBottom: 8 }}>2. Call with API key</div>
            <pre style={{ background: 'var(--bg)', borderRadius: 6, padding: '12px 16px', fontSize: 12, overflowX: 'auto', color: 'var(--text)' }}>{`curl -X POST https://your-gateway/v1/agents/<agentId>/run \\
  -H "X-API-Key: ap_your_key_here" \\
  -H "Content-Type: application/json" \\
  -d '{"message": "Summarize this week\\'s HERMESOS activity"}'`}</pre>
          </div>
          <div>
            <div style={{ color: 'var(--muted)', fontSize: 12, marginBottom: 8 }}>3. Verify a receipt</div>
            <pre style={{ background: 'var(--bg)', borderRadius: 6, padding: '12px 16px', fontSize: 12, overflowX: 'auto', color: 'var(--text)' }}>{`curl -X POST https://your-gateway/v1/receipts/verify \\
  -H "Content-Type: application/json" \\
  -d '{"receipt": "<X-AgentPort-Receipt header value>"}'`}</pre>
          </div>
        </div>
      </div>
    </div>
  )
}
