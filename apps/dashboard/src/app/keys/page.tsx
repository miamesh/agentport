'use client'

import { useState, useEffect } from 'react'

interface Agent { id: string; name: string }
interface Key { key: string; label: string; rate_limit_per_hour: number; is_active: number; created_at: number }

export default function KeysPage() {
  const [agents, setAgents] = useState<Agent[]>([])
  const [selectedAgent, setSelectedAgent] = useState('')
  const [keys, setKeys] = useState<Key[]>([])
  const [label, setLabel] = useState('')
  const [rateLimit, setRateLimit] = useState(100)
  const [creating, setCreating] = useState(false)
  const [newKey, setNewKey] = useState('')

  useEffect(() => {
    fetch('/api/agents').then(r => r.json()).then(d => {
      setAgents(d.agents ?? [])
      if (d.agents?.length > 0) setSelectedAgent(d.agents[0].id)
    })
  }, [])

  useEffect(() => {
    if (!selectedAgent) return
    fetch(`/api/agents/${selectedAgent}/keys`).then(r => r.json()).then(d => setKeys(d.keys ?? []))
  }, [selectedAgent])

  async function createKey(e: React.FormEvent) {
    e.preventDefault()
    setCreating(true)
    try {
      const res = await fetch(`/api/agents/${selectedAgent}/keys`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ label, rateLimitPerHour: rateLimit }),
      })
      const data = await res.json()
      setNewKey(data.key)
      setLabel('')
      const keysRes = await fetch(`/api/agents/${selectedAgent}/keys`)
      const keysData = await keysRes.json()
      setKeys(keysData.keys ?? [])
    } finally {
      setCreating(false)
    }
  }

  async function revokeKey(key: string) {
    if (!confirm('Revoke this API key? This cannot be undone.')) return
    await fetch(`/api/keys/${key}`, { method: 'DELETE' })
    setKeys(prev => prev.map(k => k.key === key ? { ...k, is_active: 0 } : k))
  }

  function maskKey(key: string) {
    return key.slice(0, 8) + '…' + key.slice(-4)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div>
        <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>API Keys</h1>
        <p style={{ color: 'var(--text-dim)', fontSize: 13 }}>Manage access keys for your agents.</p>
      </div>

      {agents.length > 0 && (
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <label style={{ color: 'var(--text-dim)', fontSize: 13 }}>Agent:</label>
          <select value={selectedAgent} onChange={e => setSelectedAgent(e.target.value)} style={{ width: 'auto', minWidth: 200 }}>
            {agents.map(a => (
              <option key={a.id} value={a.id}>{a.name} ({a.id})</option>
            ))}
          </select>
        </div>
      )}

      {selectedAgent && (
        <div className="card" style={{ padding: 24 }}>
          <h2 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16 }}>Create New Key</h2>
          <form onSubmit={createKey} style={{ display: 'flex', gap: 12, alignItems: 'flex-end', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: '2 1 200px' }}>
              <label style={{ fontSize: 12, color: 'var(--text-dim)' }}>Label</label>
              <input value={label} onChange={e => setLabel(e.target.value)} placeholder="production, dev, partner-x…" />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: '1 1 120px' }}>
              <label style={{ fontSize: 12, color: 'var(--text-dim)' }}>Rate Limit / hr</label>
              <input type="number" value={rateLimit} onChange={e => setRateLimit(Number(e.target.value))} min={1} max={10000} />
            </div>
            <button type="submit" className="btn btn-primary" disabled={creating}>
              {creating ? 'Creating…' : '+ Create Key'}
            </button>
          </form>
        </div>
      )}

      {newKey && (
        <div style={{ background: 'var(--green-dim)', border: '1px solid var(--green)', borderRadius: 8, padding: '16px 20px' }}>
          <div style={{ color: 'var(--green)', fontSize: 12, fontWeight: 600, marginBottom: 8 }}>
            Key created — copy it now, it won't be shown again
          </div>
          <div style={{ fontFamily: 'monospace', fontSize: 13, display: 'flex', alignItems: 'center', gap: 12 }}>
            <span>{newKey}</span>
            <button className="btn btn-ghost" style={{ padding: '4px 10px', fontSize: 11 }} onClick={() => navigator.clipboard.writeText(newKey)}>
              Copy
            </button>
            <button className="btn btn-ghost" style={{ padding: '4px 10px', fontSize: 11, color: 'var(--muted)' }} onClick={() => setNewKey('')}>
              Dismiss
            </button>
          </div>
        </div>
      )}

      <div className="card">
        {keys.length === 0 ? (
          <div style={{ padding: '40px 24px', textAlign: 'center', color: 'var(--muted)' }}>
            No API keys for this agent yet.
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                {['Key', 'Label', 'Rate Limit', 'Status', ''].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '12px 16px', color: 'var(--muted)', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {keys.map(k => (
                <tr key={k.key} style={{ borderBottom: '1px solid var(--border)', opacity: k.is_active ? 1 : 0.4 }}>
                  <td style={{ padding: '12px 16px', fontFamily: 'monospace', fontSize: 12 }}>{maskKey(k.key)}</td>
                  <td style={{ padding: '12px 16px', color: 'var(--text-dim)' }}>{k.label || '—'}</td>
                  <td style={{ padding: '12px 16px', color: 'var(--text-dim)' }}>{k.rate_limit_per_hour}/hr</td>
                  <td style={{ padding: '12px 16px' }}>
                    <span className={`badge ${k.is_active ? 'badge-green' : 'badge-gray'}`}>
                      {k.is_active ? 'Active' : 'Revoked'}
                    </span>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    {k.is_active ? (
                      <button className="btn btn-danger" style={{ fontSize: 12, padding: '4px 10px' }} onClick={() => revokeKey(k.key)}>
                        Revoke
                      </button>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
