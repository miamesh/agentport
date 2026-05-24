'use client'

import { useEffect, useState, useCallback, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'

interface Agent { id: string; name: string }
interface ApiKey {
  key: string
  label: string
  rate_limit_per_hour: number
  is_active: number
  created_at: number
}

function KeysContent() {
  const searchParams = useSearchParams()
  const defaultAgent = searchParams.get('agent') ?? ''

  const [agents, setAgents] = useState<Agent[]>([])
  const [selectedAgent, setSelectedAgent] = useState(defaultAgent)
  const [keys, setKeys] = useState<ApiKey[]>([])
  const [loadingAgents, setLoadingAgents] = useState(true)
  const [loadingKeys, setLoadingKeys] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ label: '', rateLimitPerHour: 100 })
  const [submitting, setSubmitting] = useState(false)
  const [newKey, setNewKey] = useState('')
  const [copied, setCopied] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('/api/agents')
      .then(r => r.json())
      .then(d => {
        setAgents(d.agents ?? [])
        if (!defaultAgent && d.agents?.length > 0) {
          setSelectedAgent(d.agents[0].id)
        }
      })
      .finally(() => setLoadingAgents(false))
  }, [defaultAgent])

  const loadKeys = useCallback(async () => {
    if (!selectedAgent) return
    setLoadingKeys(true)
    try {
      const r = await fetch(`/api/agents/${selectedAgent}/keys`)
      const d = await r.json()
      setKeys(d.keys ?? [])
    } catch {
      setError('Failed to load keys')
    } finally {
      setLoadingKeys(false)
    }
  }, [selectedAgent])

  useEffect(() => { loadKeys() }, [loadKeys])

  async function createKey() {
    setSubmitting(true)
    try {
      const r = await fetch(`/api/agents/${selectedAgent}/keys`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const d = await r.json()
      if (d.error) { setError(d.error); return }
      setNewKey(d.key)
      setShowModal(false)
      loadKeys()
    } catch {
      setError('Request failed')
    } finally {
      setSubmitting(false)
    }
  }

  async function revokeKey(key: string) {
    await fetch(`/api/keys/${key}`, { method: 'DELETE' })
    loadKeys()
  }

  function copy(text: string) {
    navigator.clipboard.writeText(text)
    setCopied(text)
    setTimeout(() => setCopied(''), 2000)
  }

  function fmt(ts: number) {
    return new Date(ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  }

  if (loadingAgents) return <div style={{ color: 'var(--muted)', fontSize: 13, padding: '40px 0' }}>Loading…</div>

  return (
    <div>
      <div className="dashboard-header dashboard-header-row" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <h1 className="dashboard-title">API Keys</h1>
          <p className="dashboard-subtitle">Issue and revoke API keys for your agents</p>
        </div>
        {selectedAgent && (
          <button className="btn btn-primary btn-sm" onClick={() => setShowModal(true)}>+ New Key</button>
        )}
      </div>

      {newKey && (
        <div className="alert alert-success" style={{ marginBottom: 20, flexDirection: 'column', alignItems: 'flex-start', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
            Key created — copy it now, it won't be shown again
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%', background: 'rgba(0,0,0,0.2)', borderRadius: 7, padding: '8px 12px' }}>
            <code style={{ flex: 1, fontFamily: 'var(--font-mono, ui-monospace)', fontSize: 12.5, wordBreak: 'break-all' }}>{newKey}</code>
            <button className="copy-btn" onClick={() => copy(newKey)}>{copied === newKey ? 'Copied!' : 'Copy'}</button>
          </div>
          <button className="copy-btn" onClick={() => setNewKey('')} style={{ alignSelf: 'flex-end' }}>Dismiss</button>
        </div>
      )}

      {error && (
        <div className="alert alert-error" style={{ marginBottom: 20 }}>{error}</div>
      )}

      <div style={{ marginBottom: 24 }}>
        <label className="form-label" style={{ display: 'block', marginBottom: 8 }}>Agent</label>
        <select
          className="form-select"
          style={{ maxWidth: 320 }}
          value={selectedAgent}
          onChange={e => setSelectedAgent(e.target.value)}
        >
          {agents.length === 0 && <option value="">No agents — register one first</option>}
          {agents.map(a => (
            <option key={a.id} value={a.id}>{a.name} ({a.id})</option>
          ))}
        </select>
      </div>

      {selectedAgent && (
        <div className="keys-table-wrap">
          {loadingKeys ? (
            <div style={{ padding: '40px 20px', color: 'var(--muted)', fontSize: 13 }}>Loading keys…</div>
          ) : keys.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">🔑</div>
              <h3>No keys yet</h3>
              <p>Issue the first API key for this agent</p>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Key</th>
                  <th>Label</th>
                  <th>Rate limit</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {keys.map((k) => (
                  <tr key={k.key}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span className="key-mono">{k.key.slice(0, 16)}…</span>
                        <button className="copy-btn" onClick={() => copy(k.key)}>{copied === k.key ? 'Copied!' : 'Copy'}</button>
                      </div>
                    </td>
                    <td style={{ color: 'var(--text-dim)', fontSize: 13 }}>{k.label || <span style={{ color: 'var(--muted)' }}>—</span>}</td>
                    <td style={{ color: 'var(--text-dim)', fontSize: 13 }}>{k.rate_limit_per_hour}/hr</td>
                    <td>
                      <span className={`badge ${k.is_active ? 'badge-green' : 'badge-gray'}`}>
                        {k.is_active ? 'Active' : 'Revoked'}
                      </span>
                    </td>
                    <td style={{ color: 'var(--muted)', fontSize: 12 }}>{fmt(k.created_at)}</td>
                    <td>
                      {k.is_active === 1 && (
                        <button className="btn btn-danger btn-sm" onClick={() => revokeKey(k.key)}>Revoke</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {showModal && (
        <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal" style={{ maxWidth: 420 }}>
            <h2 className="modal-title">Issue API Key</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="form-group">
                <label className="form-label">Label (optional)</label>
                <input className="form-input" placeholder="e.g. production, testing" value={form.label} onChange={e => setForm(f => ({ ...f, label: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Rate limit (calls/hour)</label>
                <input className="form-input" type="number" min="1" value={form.rateLimitPerHour} onChange={e => setForm(f => ({ ...f, rateLimitPerHour: Number(e.target.value) }))} />
              </div>
            </div>
            <div className="modal-actions">
              <button className="btn btn-ghost btn-sm" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary btn-sm" onClick={createKey} disabled={submitting || !selectedAgent}>
                {submitting ? 'Issuing…' : 'Issue Key'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default function KeysPage() {
  return (
    <Suspense fallback={<div style={{ color: 'var(--muted)', fontSize: 13, padding: '40px 0' }}>Loading…</div>}>
      <KeysContent />
    </Suspense>
  )
}
