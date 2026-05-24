'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

interface Stats {
  totalCalls: number
  totalAgents: number
  totalKeys: number
  successRate: number
  avgDurationMs: number
  recentCalls: Array<{
    id: string
    agent_id: string
    status_code: number
    duration_ms: number
    receipt_hash: string
    created_at: number
  }>
  callsByAgent: Array<{ agent_id: string; total: number; avg_ms: number }>
}

function timeAgo(ts: number) {
  const s = Math.floor((Date.now() - ts) / 1000)
  if (s < 60) return `${s}s ago`
  if (s < 3600) return `${Math.floor(s / 60)}m ago`
  return `${Math.floor(s / 3600)}h ago`
}

export default function DashboardOverview() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    fetch('/api/stats')
      .then(r => r.json())
      .then(d => {
        if (d.error) setError(true)
        else setStats(d)
      })
      .catch(() => setError(true))
  }, [])

  if (error) {
    return (
      <div>
        <div className="dashboard-header">
          <h1 className="dashboard-title">Overview</h1>
          <p className="dashboard-subtitle">Real-time gateway metrics</p>
        </div>
        <div className="card" style={{ padding: '40px 36px', maxWidth: 520 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
            <div style={{ width: 36, height: 36, borderRadius: 9, background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--red)" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M12 8v4m0 4h.01"/></svg>
            </div>
            <h2 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text)' }}>Gateway not connected</h2>
          </div>
          <p style={{ fontSize: 13.5, color: 'var(--text-dim)', lineHeight: 1.6, marginBottom: 20 }}>
            AgentPort cannot reach the gateway. Set <code style={{ background: 'var(--surface2)', padding: '1px 6px', borderRadius: 4, fontSize: 12 }}>GATEWAY_URL</code> and <code style={{ background: 'var(--surface2)', padding: '1px 6px', borderRadius: 4, fontSize: 12 }}>ADMIN_SECRET</code> in your environment.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[
              { n: '1', text: 'Deploy the gateway (Vercel / Railway / self-hosted)' },
              { n: '2', text: 'Set GATEWAY_URL + ADMIN_SECRET in this app\'s env vars' },
              { n: '3', text: 'Redeploy, then refresh this page' },
            ].map(({ n, text }) => (
              <div key={n} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <span style={{ width: 22, height: 22, borderRadius: 6, background: 'var(--amber-dim)', border: '1px solid rgba(201,138,58,0.22)', fontSize: 11, fontWeight: 700, color: 'var(--amber)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{n}</span>
                <span style={{ fontSize: 13, color: 'var(--text-dim)', paddingTop: 2 }}>{text}</span>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 24 }}>
            <Link href="/docs" className="btn btn-outline btn-sm">Read the docs</Link>
          </div>
        </div>
      </div>
    )
  }

  if (!stats) {
    return (
      <div>
        <div className="dashboard-header">
          <h1 className="dashboard-title">Overview</h1>
        </div>
        <div className="stats-grid">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="stat-card" style={{ opacity: 0.4 }}>
              <div className="stat-label">Loading…</div>
              <div className="stat-value" style={{ fontSize: 28 }}>—</div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="dashboard-header">
        <h1 className="dashboard-title">Overview</h1>
        <p className="dashboard-subtitle">Live gateway metrics</p>
      </div>

      <div className="stats-grid">
        {[
          { label: 'Total Calls', value: stats.totalCalls.toLocaleString(), sub: 'all time' },
          { label: 'Agents', value: stats.totalAgents, sub: 'registered' },
          { label: 'Active Keys', value: stats.totalKeys, sub: 'API keys issued' },
          { label: 'Success Rate', value: `${stats.successRate}%`, sub: `avg ${stats.avgDurationMs}ms` },
        ].map(({ label, value, sub }) => (
          <div key={label} className="stat-card">
            <div className="stat-label">{label}</div>
            <div className="stat-value">{value}</div>
            <div className="stat-sub">{sub}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--text)' }}>Recent Calls</span>
          <Link href="/dashboard/explorer" style={{ fontSize: 12, color: 'var(--text-dim)', textDecoration: 'none' }}>View all →</Link>
        </div>
        {stats.recentCalls.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📭</div>
            <h3>No calls yet</h3>
            <p>Run your first agent call to see it here</p>
          </div>
        ) : (
          <div className="table-scroll"><table className="data-table">
            <thead>
              <tr>
                <th>Call ID</th>
                <th>Agent</th>
                <th>Status</th>
                <th>Duration</th>
                <th>Receipt</th>
                <th>When</th>
              </tr>
            </thead>
            <tbody>
              {stats.recentCalls.slice(0, 20).map((c) => (
                <tr key={c.id}>
                  <td><span className="key-mono">{c.id.slice(0, 8)}</span></td>
                  <td><span className="key-mono">{c.agent_id}</span></td>
                  <td>
                    <span className={`badge ${c.status_code < 300 ? 'badge-green' : c.status_code < 500 ? 'badge-yellow' : 'badge-red'}`}>
                      {c.status_code}
                    </span>
                  </td>
                  <td style={{ color: 'var(--text-dim)', fontSize: 13 }}>{c.duration_ms}ms</td>
                  <td><span className="key-mono" style={{ fontSize: 11 }}>{c.receipt_hash.slice(0, 12)}…</span></td>
                  <td style={{ color: 'var(--muted)', fontSize: 12 }}>{timeAgo(c.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table></div>
        )}
      </div>
    </div>
  )
}
