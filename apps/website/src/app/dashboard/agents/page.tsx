'use client'

import { useEffect, useState, useCallback } from 'react'

interface Agent {
  id: string
  name: string
  hermes_url: string
  hermes_path: string
  description: string
  is_public: number
  pricing_mode: string
  price_per_call: string
  created_at: number
}

interface FormData {
  name: string
  hermesUrl: string
  hermesPath: string
  description: string
  isPublic: boolean
  pricingMode: string
  pricePerCall: string
}

const EMPTY_FORM: FormData = {
  name: '',
  hermesUrl: '',
  hermesPath: '/api/chat',
  description: '',
  isPublic: false,
  pricingMode: 'free',
  pricePerCall: '0',
}

export default function AgentsPage() {
  const [agents, setAgents] = useState<Agent[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editAgent, setEditAgent] = useState<Agent | null>(null)
  const [form, setForm] = useState<FormData>(EMPTY_FORM)
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState('')
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [pingStatus, setPingStatus] = useState<'idle' | 'checking' | 'ok' | 'fail'>('idle')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const r = await fetch('/api/agents')
      const d = await r.json()
      if (d.error) { setError(d.error); return }
      setAgents(d.agents ?? [])
    } catch {
      setError('Gateway unreachable')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  function openCreate() {
    setEditAgent(null)
    setForm(EMPTY_FORM)
    setShowModal(true)
  }

  function openEdit(a: Agent) {
    setEditAgent(a)
    setForm({
      name: a.name,
      hermesUrl: a.hermes_url,
      hermesPath: a.hermes_path,
      description: a.description,
      isPublic: a.is_public === 1,
      pricingMode: a.pricing_mode,
      pricePerCall: a.price_per_call,
    })
    setShowModal(true)
  }

  async function pingHermes() {
    if (!form.hermesUrl.trim()) return
    setPingStatus('checking')
    try {
      const r = await fetch('/api/ping', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: form.hermesUrl }),
      })
      setPingStatus(r.ok ? 'ok' : 'fail')
    } catch {
      setPingStatus('fail')
    }
  }

  async function submit() {
    if (!form.name.trim() || !form.hermesUrl.trim()) return
    setSubmitting(true)
    try {
      const url = editAgent ? `/api/agents/${editAgent.id}` : '/api/agents'
      const method = editAgent ? 'PATCH' : 'POST'
      const r = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
      const d = await r.json()
      if (d.error) { setError(d.error); return }
      setSuccess(editAgent ? 'Agent updated.' : `Agent created: ${d.agentId}`)
      setShowModal(false)
      load()
    } catch {
      setError('Request failed')
    } finally {
      setSubmitting(false)
    }
  }

  async function confirmDelete(id: string) {
    await fetch(`/api/agents/${id}`, { method: 'DELETE' })
    setDeleteId(null)
    load()
  }

  const paidMode = form.pricingMode !== 'free'

  return (
    <div>
      <div className="dashboard-header dashboard-header-row" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <h1 className="dashboard-title">Agents</h1>
          <p className="dashboard-subtitle">Register and manage your Hermes agent endpoints</p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={openCreate}>+ New Agent</button>
      </div>

      {success && (
        <div className="alert alert-success" style={{ marginBottom: 20 }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
          {success}
        </div>
      )}
      {error && (
        <div className="alert alert-error" style={{ marginBottom: 20 }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M12 8v4m0 4h.01"/></svg>
          {error}
        </div>
      )}

      {loading ? (
        <div style={{ color: 'var(--muted)', fontSize: 13, padding: '40px 0' }}>Loading agents…</div>
      ) : agents.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🤖</div>
          <h3>No agents registered</h3>
          <p>Add your first Hermes agent to start routing calls through AgentPort</p>
          <button className="btn btn-primary btn-sm" style={{ marginTop: 16 }} onClick={openCreate}>Register agent</button>
        </div>
      ) : (
        <div className="agents-grid">
          {agents.map((a) => (
            <div key={a.id} className="agent-card">
              <div className="agent-card-header">
                <div>
                  <div className="agent-name">{a.name}</div>
                  <div className="agent-id">{a.id}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  {a.is_public === 1 && <span className="badge badge-green">Public</span>}
                  <span className={`badge ${a.pricing_mode === 'free' ? 'badge-gray' : 'badge-purple'}`}>
                    {a.pricing_mode === 'free' ? 'Free' : `${a.price_per_call} AGNP`}
                  </span>
                </div>
              </div>

              {a.description && <p className="agent-desc">{a.description}</p>}

              <div style={{ background: 'var(--bg)', borderRadius: 7, padding: '8px 12px', fontFamily: 'var(--font-mono, ui-monospace)', fontSize: 11.5, color: 'var(--text-dim)' }}>
                {a.hermes_url}{a.hermes_path}
              </div>

              <div className="agent-actions">
                <button className="btn btn-ghost btn-sm" onClick={() => openEdit(a)}>Edit</button>
                <button className="btn btn-danger btn-sm" onClick={() => setDeleteId(a.id)}>Delete</button>
                <a href={`/dashboard/keys?agent=${a.id}`} className="btn btn-outline btn-sm">Keys</a>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <h2 className="modal-title">{editAgent ? 'Edit Agent' : 'Register Agent'}</h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="form-group">
                <label className="form-label">Name</label>
                <input className="form-input" placeholder="My Hermes Agent" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Hermes URL</label>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input className="form-input" placeholder="https://myagent.up.railway.app" value={form.hermesUrl} onChange={e => { setForm(f => ({ ...f, hermesUrl: e.target.value })); setPingStatus('idle') }} />
                    <button
                      type="button"
                      className={`btn btn-sm ${pingStatus === 'ok' ? 'btn-primary' : pingStatus === 'fail' ? 'btn-danger' : 'btn-outline'}`}
                      style={{ flexShrink: 0 }}
                      onClick={pingHermes}
                      disabled={!form.hermesUrl.trim() || pingStatus === 'checking'}
                      title="Test connection"
                    >
                      {pingStatus === 'checking' ? '…' : pingStatus === 'ok' ? '✓' : pingStatus === 'fail' ? '✗' : 'Ping'}
                    </button>
                  </div>
                  {pingStatus === 'ok' && <div className="form-hint" style={{ color: 'var(--green)' }}>Agent reachable</div>}
                  {pingStatus === 'fail' && <div className="form-error">Cannot reach this URL</div>}
                </div>
                <div className="form-group">
                  <label className="form-label">Path</label>
                  <input className="form-input" placeholder="/api/chat" value={form.hermesPath} onChange={e => setForm(f => ({ ...f, hermesPath: e.target.value }))} />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="form-textarea" placeholder="What does this agent do?" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Pricing</label>
                  <select className="form-select" value={form.pricingMode} onChange={e => setForm(f => ({ ...f, pricingMode: e.target.value }))}>
                    <option value="free">Free</option>
                    <option value="per_call">Per call (AGNP)</option>
                  </select>
                </div>
                {paidMode && (
                  <div className="form-group">
                    <label className="form-label">Price per call</label>
                    <input className="form-input" type="number" min="0" step="0.01" value={form.pricePerCall} onChange={e => setForm(f => ({ ...f, pricePerCall: e.target.value }))} />
                  </div>
                )}
              </div>

              <label className="toggle-label">
                <input type="checkbox" checked={form.isPublic} onChange={e => setForm(f => ({ ...f, isPublic: e.target.checked }))} />
                List in public registry
              </label>
            </div>

            <div className="modal-actions">
              <button className="btn btn-ghost btn-sm" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary btn-sm" onClick={submit} disabled={submitting}>
                {submitting ? 'Saving…' : editAgent ? 'Update' : 'Register'}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteId && (
        <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && setDeleteId(null)}>
          <div className="modal" style={{ maxWidth: 400 }}>
            <h2 className="modal-title">Delete agent?</h2>
            <p style={{ fontSize: 13.5, color: 'var(--text-dim)' }}>This will permanently delete the agent and all its API keys. This cannot be undone.</p>
            <div className="modal-actions">
              <button className="btn btn-ghost btn-sm" onClick={() => setDeleteId(null)}>Cancel</button>
              <button className="btn btn-danger btn-sm" onClick={() => confirmDelete(deleteId)}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
