'use client'

import type { RegistryAgent } from '@/lib/registry'
import { isOnline, relTime } from '@/lib/utils'

const PRICING_CONFIG: Record<string, { label: string; cls: string }> = {
  free:      { label: 'Free',    cls: 'badge-green' },
  'api-key': { label: 'API Key', cls: 'badge-blue' },
  paid:      { label: 'Paid',    cls: 'badge-yellow' },
}

export function AgentCard({ agent }: { agent: RegistryAgent }) {
  const pricing = PRICING_CONFIG[agent.pricing_mode] ?? { label: agent.pricing_mode, cls: 'badge-gray' }
  const online = isOnline(agent.last_seen)
  const gatewayHost = (() => { try { return new URL(agent.gateway_url).hostname } catch { return agent.gateway_url } })()

  return (
    <div
      className="card agent-card"
      style={{ padding: '24px 28px', display: 'flex', flexDirection: 'column', gap: 16, cursor: 'default' }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
            {online && <span className="live-dot" />}
            <h3 style={{ fontSize: 16, fontWeight: 700, letterSpacing: '-0.01em' }}>{agent.name}</h3>
          </div>
          <p style={{ color: 'var(--text-dim)', fontSize: 13, lineHeight: 1.5 }}>
            {agent.description || 'No description provided.'}
          </p>
        </div>
        <span className={`badge ${pricing.cls}`} style={{ flexShrink: 0 }}>{pricing.label}</span>
      </div>

      <div style={{ background: 'var(--bg2)', borderRadius: 6, padding: '10px 14px', fontFamily: 'ui-monospace, monospace', fontSize: 11.5, wordBreak: 'break-all' }}>
        <div style={{ color: 'var(--muted)', marginBottom: 4, fontSize: 11 }}>Endpoint</div>
        <div style={{ color: 'var(--green)' }}>
          POST {agent.gateway_url}/v1/agents/{agent.agent_id}/run
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: 20 }}>
          <div>
            <div style={{ fontSize: 18, fontWeight: 700 }}>{agent.call_count.toLocaleString()}</div>
            <div style={{ fontSize: 11, color: 'var(--muted)' }}>total calls</div>
          </div>
          {agent.pricing_mode === 'paid' && Number(agent.price_per_call) > 0 && (
            <div>
              <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--yellow)' }}>{agent.price_per_call}</div>
              <div style={{ fontSize: 11, color: 'var(--muted)' }}>AGNP / call</div>
            </div>
          )}
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 11, color: online ? 'var(--green)' : 'var(--muted)' }}>
            {online ? '● Online' : '○ Offline'}
          </div>
          <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2 }}>via {gatewayHost}</div>
          <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 1 }}>seen {relTime(agent.last_seen)}</div>
        </div>
      </div>
    </div>
  )
}
