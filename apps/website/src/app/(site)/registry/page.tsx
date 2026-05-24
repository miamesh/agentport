import { listAgents, getStats } from '@/lib/registry'
import { AgentCard } from '@/components/AgentCard'
import { isOnline } from '@/lib/utils'

export const revalidate = 30

export default function RegistryPage() {
  const agents = listAgents(50)
  const stats = getStats()
  const onlineCount = agents.filter(a => isOnline(a.last_seen)).length

  const byPricing = {
    free:      agents.filter(a => a.pricing_mode === 'free').length,
    'api-key': agents.filter(a => a.pricing_mode === 'api-key').length,
    paid:      agents.filter(a => a.pricing_mode === 'paid').length,
  }

  return (
    <div>
      {/* Header */}
      <div style={{ borderBottom: '1px solid var(--border)', padding: '56px 0 48px' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 24 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                <span className="badge badge-gray">Global Registry</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span className="live-dot" />
                  <span style={{ color: 'var(--green)', fontSize: 12 }}>{onlineCount} online now</span>
                </div>
              </div>
              <h1 style={{ fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 800, letterSpacing: '-0.03em', marginBottom: 12 }}>
                AgentPort Registry
              </h1>
              <p style={{ color: 'var(--text-dim)', fontSize: 15, maxWidth: 520, lineHeight: 1.6 }}>
                Public agents from every AgentPort deployment. Operators register by setting{' '}
                <code style={{ color: 'var(--amber)', background: 'var(--amber-dim)', padding: '1px 6px', borderRadius: 4, fontSize: 13 }}>REGISTRY_URL</code>{' '}
                in their gateway config.
              </p>
            </div>

            <div className="registry-stats" style={{ display: 'flex', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, overflow: 'hidden' }}>
              {[
                { label: 'Total Agents', value: stats.totalAgents },
                { label: 'Total Calls',  value: stats.totalCalls.toLocaleString() },
                { label: 'Active Now',   value: stats.activeNow },
              ].map(({ label, value }, i) => (
                <div key={label} style={{ padding: '18px 28px', borderRight: i < 2 ? '1px solid var(--border)' : 'none', textAlign: 'center', minWidth: 90 }}>
                  <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--amber)' }}>{value}</div>
                  <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 3 }}>{label}</div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12, marginTop: 28, flexWrap: 'wrap' }}>
            {[
              { label: 'Free',    count: byPricing.free,      cls: 'badge-green' },
              { label: 'API Key', count: byPricing['api-key'], cls: 'badge-blue' },
              { label: 'Paid',    count: byPricing.paid,       cls: 'badge-yellow' },
            ].map(({ label, count, cls }) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className={`badge ${cls}`}>{label}</span>
                <span style={{ color: 'var(--muted)', fontSize: 12 }}>{count} agents</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Agent grid */}
      <div className="container" style={{ padding: '40px 24px 80px' }}>
        {agents.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0' }}>
            <h3 style={{ color: 'var(--text-dim)', marginBottom: 12 }}>No agents registered yet</h3>
            <p style={{ color: 'var(--muted)', fontSize: 14, maxWidth: 380, margin: '0 auto 28px' }}>
              Deploy AgentPort and set <code>REGISTRY_URL</code> to appear here.
            </p>
            <a href="https://github.com" className="btn btn-outline" style={{ fontSize: 13 }}>
              Get Started →
            </a>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: 20 }}>
            {agents.map(agent => <AgentCard key={agent.id} agent={agent} />)}
          </div>
        )}
      </div>

      {/* How to register */}
      <div style={{ background: 'var(--surface)', borderTop: '1px solid var(--border)', padding: '56px 0' }}>
        <div className="container" style={{ maxWidth: 780 }}>
          <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 8, letterSpacing: '-0.02em' }}>List your agent</h2>
          <p style={{ color: 'var(--text-dim)', fontSize: 14, marginBottom: 28 }}>
            Add two lines to your gateway config. Public agents are automatically pushed to the registry when registered.
          </p>
          <div className="code-block">
            <pre style={{ color: 'var(--text-dim)', margin: 0 }}><code>{`# apps/gateway/.env
REGISTRY_URL=https://agentport.dev
REGISTRY_SECRET=your-shared-secret
GATEWAY_PUBLIC_URL=https://your-gateway.example.com

# Public agents are pushed automatically on POST /admin/agents`}</code></pre>
          </div>
        </div>
      </div>
    </div>
  )
}
