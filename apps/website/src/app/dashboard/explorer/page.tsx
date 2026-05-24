'use client'

import { useEffect, useState, useCallback } from 'react'

interface Call {
  id: string; agent_id: string; status_code: number; duration_ms: number
  receipt_hash: string; request_hash?: string; response_hash?: string; created_at: number
}
interface Agent { id: string; name: string }

function timeAgo(ts: number) {
  const s = Math.floor((Date.now() - ts) / 1000)
  if (s < 60) return `${s}s ago`
  if (s < 3600) return `${Math.floor(s / 60)}m ago`
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`
  return `${Math.floor(s / 86400)}d ago`
}

const PAGE_SIZE = 20

export default function ExplorerPage() {
  const [agents, setAgents] = useState<Agent[]>([])
  const [selectedAgent, setSelectedAgent] = useState<string>('__all__')
  const [calls, setCalls] = useState<Call[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState<Call | null>(null)
  const [verifying, setVerifying] = useState(false)
  const [verifyResult, setVerifyResult] = useState<Record<string, unknown> | null>(null)

  useEffect(() => {
    fetch('/api/agents').then(r => r.json()).then(d => setAgents(d.agents ?? []))
  }, [])

  const loadCalls = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      if (selectedAgent === '__all__') {
        // Use stats for all-agents view (no pagination on stats, limited to 50)
        const r = await fetch('/api/stats')
        const d = await r.json()
        if (d.error) { setError(d.error); return }
        setCalls(d.recentCalls ?? [])
        setTotal(d.recentCalls?.length ?? 0)
      } else {
        // Per-agent paginated receipts
        const r = await fetch(`/api/agents/${selectedAgent}/receipts?limit=${PAGE_SIZE}&page=${page}`)
        const d = await r.json()
        setCalls(d.receipts ?? [])
        setTotal(d.total ?? 0)
      }
    } catch {
      setError('Gateway unreachable')
    } finally {
      setLoading(false)
    }
  }, [selectedAgent, page])

  useEffect(() => { loadCalls() }, [loadCalls])
  useEffect(() => { setPage(1) }, [selectedAgent])

  async function verify(call: Call) {
    setSelected(call)
    setVerifyResult(null)
    setVerifying(true)
    try {
      const gatewayUrl = process.env.NEXT_PUBLIC_GATEWAY_URL ?? ''
      const r = await fetch(`${gatewayUrl}/v1/receipts/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ receipt: call.receipt_hash }),
      })
      setVerifyResult(await r.json())
    } catch {
      setVerifyResult({ error: 'Could not reach gateway' })
    } finally {
      setVerifying(false)
    }
  }

  const totalPages = Math.ceil(total / PAGE_SIZE)
  const agentName = (id: string) => agents.find(a => a.id === id)?.name ?? id

  return (
    <div>
      <div className="dashboard-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 className="dashboard-title">Call Explorer</h1>
          <p className="dashboard-subtitle">Browse and verify agent call receipts</p>
        </div>
        <select
          className="form-select"
          style={{ maxWidth: 260 }}
          value={selectedAgent}
          onChange={e => setSelectedAgent(e.target.value)}
        >
          <option value="__all__">All agents (last 50)</option>
          {agents.map(a => <option key={a.id} value={a.id}>{a.name} ({a.id})</option>)}
        </select>
      </div>

      {error && <div className="alert alert-error" style={{ marginBottom: 20 }}>{error}</div>}

      {loading ? (
        <div style={{ color: 'var(--muted)', fontSize: 13, padding: '40px 0' }}>Loading calls…</div>
      ) : calls.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📋</div>
          <h3>No calls logged yet</h3>
          <p>Run a call via any registered agent to see it here</p>
        </div>
      ) : (
        <>
          <div className="explorer-grid" style={{ gridTemplateColumns: selected ? '1fr 380px' : '1fr' }}>
            <div className="card table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Call ID</th>
                    <th>Agent</th>
                    <th>Status</th>
                    <th>Duration</th>
                    <th>Time</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {calls.map((c) => (
                    <tr key={c.id} style={{ background: selected?.id === c.id ? 'var(--amber-dim)' : undefined }}>
                      <td><span className="key-mono">{c.id.slice(0, 8)}</span></td>
                      <td style={{ fontSize: 12, color: 'var(--text-dim)' }}>{agentName(c.agent_id)}</td>
                      <td><span className={`badge ${c.status_code < 300 ? 'badge-green' : c.status_code < 500 ? 'badge-yellow' : 'badge-red'}`}>{c.status_code}</span></td>
                      <td style={{ color: 'var(--text-dim)', fontSize: 13 }}>{c.duration_ms}ms</td>
                      <td style={{ color: 'var(--muted)', fontSize: 12 }}>{timeAgo(c.created_at)}</td>
                      <td><button className="btn btn-outline btn-sm" onClick={() => verify(c)}>Verify</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {selected && (
              <div className="card" style={{ padding: '20px 22px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                  <span style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--text)' }}>Receipt Detail</span>
                  <button className="copy-btn" onClick={() => setSelected(null)}>✕</button>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {[
                    { label: 'Call ID', value: selected.id },
                    { label: 'Agent', value: agentName(selected.agent_id) },
                    { label: 'Status', value: String(selected.status_code) },
                    { label: 'Duration', value: `${selected.duration_ms}ms` },
                  ].map(({ label, value }) => (
                    <div key={label}>
                      <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: 3 }}>{label}</div>
                      <div className="key-mono" style={{ fontSize: 12 }}>{value}</div>
                    </div>
                  ))}
                  <div>
                    <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: 3 }}>Receipt Hash</div>
                    <div className="key-mono" style={{ fontSize: 11, wordBreak: 'break-all', color: 'var(--green)' }}>{selected.receipt_hash}</div>
                  </div>
                </div>
                <div style={{ marginTop: 16, borderTop: '1px solid var(--border)', paddingTop: 16 }}>
                  {verifying && <div style={{ fontSize: 13, color: 'var(--muted)' }}>Verifying…</div>}
                  {verifyResult && (
                    <div>
                      <div style={{ marginBottom: 10 }}>
                        {(verifyResult as { valid?: boolean }).valid
                          ? <span className="badge badge-green">✓ Valid receipt</span>
                          : <span className="badge badge-red">✗ Invalid</span>}
                      </div>
                      <pre style={{ fontSize: 11, fontFamily: 'var(--font-mono, ui-monospace)', color: 'var(--text-dim)', background: 'var(--bg)', borderRadius: 7, padding: '10px 12px', overflow: 'auto', maxHeight: 180 }}>
                        {JSON.stringify(verifyResult, null, 2)}
                      </pre>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {selectedAgent !== '__all__' && totalPages > 1 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 16, justifyContent: 'center' }}>
              <button className="btn btn-ghost btn-sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>← Prev</button>
              <span style={{ fontSize: 13, color: 'var(--text-dim)' }}>Page {page} of {totalPages} ({total} total)</span>
              <button className="btn btn-ghost btn-sm" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}>Next →</button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
