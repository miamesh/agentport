'use client'

import { useState, useEffect } from 'react'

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

async function fetchAgents(): Promise<Agent[]> {
  const res = await fetch('/api/agents')
  const data = await res.json()
  return data.agents ?? []
}

async function registerAgent(form: {
  name: string; hermesUrl: string; hermesPath: string
  description: string; isPublic: boolean; pricingMode: string; pricePerCall: string
}) {
  const res = await fetch('/api/agents', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(form),
  })
  return res.json()
}

async function deleteAgent(id: string) {
  await fetch(`/api/agents/${id}`, { method: 'DELETE' })
}

const PRICING_LABELS: Record<string, string> = {
  free: 'Free',
  'api-key': 'API Key',
  paid: 'Paid',
}

export default function AgentsPage() {
  const [agents, setAgents] = useState<Agent[] | null>(null)
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({
    name: '', hermesUrl: 'http://localhost:3000', hermesPath: '/api/chat',
    description: '', isPublic: false, pricingMode: 'free', pricePerCall: '0',
  })
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fetchAgents().then(setAgents).finally(() => setLoading(false))
  }, [])

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    try {
      await registerAgent(form)
      setShowForm(false)
      setAgents(null)
      setForm({ name: '', hermesUrl: 'http://localhost:3000', hermesPath: '/api/chat', description: '', isPublic: false, pricingMode: 'free', pricePerCall: '0' })
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete(id: string) {
    if (!confirm(`Delete agent ${id}?`)) return
    await deleteAgent(id)
    setAgents((a) => a?.filter((x) => x.id !== id) ?? null)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>Agents</h1>
          <p style={{ color: 'var(--text-dim)', fontSize: 13 }}>Register and manage your Hermes agent endpoints.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕ Cancel' : '+ Register Agent'}
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ padding: 24 }}>
          <h2 style={{ fontSize: 15, fontWeight: 600, marginBottom: 20 }}>Register a Hermes Agent</h2>
          <form onSubmit={handleRegister} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label style={{ fontSize: 12, color: 'var(--text-dim)' }}>Name *</label>
              <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="my-trader-bot" required />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label style={{ fontSize: 12, color: 'var(--text-dim)' }}>Hermes URL *</label>
              <input value={form.hermesUrl} onChange={e => setForm(f => ({ ...f, hermesUrl: e.target.value }))} placeholder="http://localhost:3000" required />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label style={{ fontSize: 12, color: 'var(--text-dim)' }}>API Path</label>
              <input value={form.hermesPath} onChange={e => setForm(f => ({ ...f, hermesPath: e.target.value }))} placeholder="/api/chat" />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label style={{ fontSize: 12, color: 'var(--text-dim)' }}>Pricing Mode</label>
              <select value={form.pricingMode} onChange={e => setForm(f => ({ ...f, pricingMode: e.target.value }))}>
                <option value="free">Free</option>
                <option value="api-key">API Key gated</option>
                <option value="paid">Paid (x402 / HERMESOS)</option>
              </select>
            </div>
            {form.pricingMode === 'paid' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <label style={{ fontSize: 12, color: 'var(--text-dim)' }}>Price per call (HERMESOS)</label>
                <input value={form.pricePerCall} onChange={e => setForm(f => ({ ...f, pricePerCall: e.target.value }))} placeholder="0.001" />
              </div>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, gridColumn: '1 / -1' }}>
              <label style={{ fontSize: 12, color: 'var(--text-dim)' }}>Description</label>
              <input value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="What does this agent do?" />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, gridColumn: '1 / -1' }}>
              <input type="checkbox" id="isPublic" checked={form.isPublic} onChange={e => setForm(f => ({ ...f, isPublic: e.target.checked }))} style={{ width: 'auto' }} />
              <label htmlFor="isPublic" style={{ fontSize: 13, color: 'var(--text-dim)', cursor: 'pointer' }}>
                List in public explorer
              </label>
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Registering…' : 'Register Agent'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="card">
        {loading && (
          <div style={{ padding: '40px 24px', textAlign: 'center', color: 'var(--muted)' }}>Loading…</div>
        )}
        {!loading && agents?.length === 0 && (
          <div style={{ padding: '40px 24px', textAlign: 'center', color: 'var(--muted)' }}>
            No agents registered yet. Click "Register Agent" above.
          </div>
        )}
        {!loading && agents && agents.length > 0 && (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                {['Name', 'Endpoint', 'Hermes URL', 'Pricing', 'Visibility', ''].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '12px 16px', color: 'var(--muted)', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {agents.map((agent) => (
                <tr key={agent.id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ fontWeight: 600 }}>{agent.name}</div>
                    <div style={{ color: 'var(--muted)', fontSize: 11 }}>{agent.id}</div>
                  </td>
                  <td style={{ padding: '14px 16px', fontFamily: 'monospace', fontSize: 12, color: 'var(--green)' }}>
                    /v1/agents/{agent.id}/run
                  </td>
                  <td style={{ padding: '14px 16px', color: 'var(--text-dim)', fontSize: 12 }}>
                    {agent.hermes_url}{agent.hermes_path}
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <span className={`badge ${agent.pricing_mode === 'free' ? 'badge-gray' : agent.pricing_mode === 'paid' ? 'badge-yellow' : 'badge-green'}`}>
                      {PRICING_LABELS[agent.pricing_mode] ?? agent.pricing_mode}
                    </span>
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <span className={`badge ${agent.is_public ? 'badge-green' : 'badge-gray'}`}>
                      {agent.is_public ? 'Public' : 'Private'}
                    </span>
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <button className="btn btn-danger" style={{ fontSize: 12, padding: '4px 10px' }} onClick={() => handleDelete(agent.id)}>
                      Delete
                    </button>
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
