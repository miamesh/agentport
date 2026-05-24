'use client'

import { useState } from 'react'

interface VerifyResult {
  valid: boolean
  receipt?: {
    callId: string
    agentId: string
    timestamp: number
    requestHash: string
    responseHash: string
    receiptHash: string
  }
  onChain?: {
    found: boolean
    callId?: string
    statusCode?: number
    durationMs?: number
    timestamp?: number
  }
  error?: string
}

export default function ReceiptsPage() {
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<VerifyResult | null>(null)

  async function verify() {
    if (!input.trim()) return
    setLoading(true)
    setResult(null)
    try {
      const gatewayUrl = process.env.NEXT_PUBLIC_GATEWAY_URL ?? ''
      const r = await fetch(`${gatewayUrl}/v1/receipts/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ receipt: input.trim() }),
      })
      const d = await r.json()
      setResult(d)
    } catch {
      setResult({ valid: false, error: 'Could not reach gateway' })
    } finally {
      setLoading(false)
    }
  }

  function fmt(ts: number) {
    return new Date(ts).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'long' })
  }

  return (
    <div>
      <div className="dashboard-header">
        <h1 className="dashboard-title">Receipt Verifier</h1>
        <p className="dashboard-subtitle">Verify any AgentPort cryptographic receipt on-chain</p>
      </div>

      <div className="card" style={{ padding: '28px 32px', maxWidth: 680 }}>
        <p style={{ fontSize: 13.5, color: 'var(--text-dim)', lineHeight: 1.65, marginBottom: 20 }}>
          Every call through AgentPort produces a <strong style={{ color: 'var(--text)' }}>cryptographic receipt</strong> — a SHA-256 hash chain binding the call ID, agent ID, timestamp, and hashes of both the request and response. Paste the receipt hash (from the <code style={{ background: 'var(--surface2)', padding: '1px 5px', borderRadius: 4, fontSize: 12 }}>X-AgentPort-Receipt</code> header) below to verify it.
        </p>

        <div className="form-group" style={{ marginBottom: 16 }}>
          <label className="form-label">Receipt hash or encoded receipt</label>
          <textarea
            className="form-textarea"
            style={{ minHeight: 60, fontFamily: 'var(--font-mono, ui-monospace)', fontSize: 12 }}
            placeholder="Paste X-AgentPort-Receipt header value or receipt hash…"
            value={input}
            onChange={e => setInput(e.target.value)}
          />
        </div>

        <button className="btn btn-primary btn-sm" onClick={verify} disabled={loading || !input.trim()}>
          {loading ? 'Verifying…' : 'Verify Receipt'}
        </button>
      </div>

      {result && (
        <div style={{ marginTop: 24, maxWidth: 680 }}>
          <div className={`alert ${result.valid ? 'alert-success' : 'alert-error'}`} style={{ marginBottom: 16, fontSize: 14, fontWeight: 600 }}>
            {result.valid ? '✓ Receipt is valid and tamper-proof' : `✗ ${result.error ?? 'Receipt is invalid or not found'}`}
          </div>

          {result.receipt && (
            <div className="card table-scroll">
              <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)', fontSize: 12, fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--muted)' }}>
                Receipt Data
              </div>
              <table className="data-table">
                <tbody>
                  {[
                    { k: 'Call ID', v: result.receipt.callId },
                    { k: 'Agent ID', v: result.receipt.agentId },
                    { k: 'Timestamp', v: fmt(result.receipt.timestamp) },
                    { k: 'Request Hash', v: result.receipt.requestHash },
                    { k: 'Response Hash', v: result.receipt.responseHash },
                    { k: 'Receipt Hash', v: result.receipt.receiptHash },
                  ].map(({ k, v }) => (
                    <tr key={k}>
                      <td style={{ color: 'var(--muted)', fontSize: 11.5, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', width: 140 }}>{k}</td>
                      <td className="key-mono" style={{ wordBreak: 'break-all', fontSize: 12 }}>{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {result.onChain && (
                <>
                  <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)', borderTop: '1px solid var(--border)', fontSize: 12, fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--muted)' }}>
                    On-Chain Status
                  </div>
                  <div style={{ padding: '16px 20px' }}>
                    {result.onChain.found ? (
                      <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
                        <div>
                          <div style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.07em' }}>Status</div>
                          <span className={`badge ${(result.onChain.statusCode ?? 0) < 300 ? 'badge-green' : 'badge-red'}`}>{result.onChain.statusCode}</span>
                        </div>
                        <div>
                          <div style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.07em' }}>Duration</div>
                          <span style={{ fontSize: 14, fontWeight: 700 }}>{result.onChain.durationMs}ms</span>
                        </div>
                        {result.onChain.timestamp && (
                          <div>
                            <div style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.07em' }}>Recorded at</div>
                            <span style={{ fontSize: 13, color: 'var(--text-dim)' }}>{fmt(result.onChain.timestamp)}</span>
                          </div>
                        )}
                      </div>
                    ) : (
                      <span className="badge badge-yellow">Not found in local DB — receipt may be from another gateway instance</span>
                    )}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
