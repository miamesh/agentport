'use client'

import { useState, useRef, useEffect } from 'react'

interface Message {
  role: 'user' | 'agent' | 'system'
  content: string
  meta?: {
    callId: string
    durationMs: number
    receiptHash: string
    verified: boolean
    receipt: string
  }
}

const SUGGESTIONS = [
  'What is the AGNP token?',
  'How do x402 payments work?',
  'How does agent-to-agent commerce work?',
  'Explain the receipt algorithm',
  'How do I deploy AgentPort?',
]

// Browser-safe base64url decode (no Buffer dependency)
function decodeReceipt(encoded: string) {
  try {
    const base64 = encoded.replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4)
    return JSON.parse(atob(padded))
  } catch {
    return null
  }
}

export default function Terminal() {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'system', content: 'Connected to demo-agent · free · AgentPort v0.1.0' },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [displayedContent, setDisplayedContent] = useState<string>('')
  const [isTyping, setIsTyping] = useState(false)
  const [expandedReceipt, setExpandedReceipt] = useState<string | null>(null)
  // Scroll the terminal body itself — never the page
  const bodyRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const el = bodyRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [messages, displayedContent])

  async function send(text?: string) {
    const msg = (text ?? input).trim()
    if (!msg || loading) return

    setInput('')
    setMessages(prev => [...prev, { role: 'user', content: msg }])
    setLoading(true)
    setDisplayedContent('')

    try {
      const res = await fetch('/api/demo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: msg }),
      })
      const data = await res.json()

      setLoading(false)
      setIsTyping(true)

      let i = 0
      const content: string = data.content
      const interval = setInterval(() => {
        i += 3
        setDisplayedContent(content.slice(0, i))
        if (i >= content.length) {
          clearInterval(interval)
          setIsTyping(false)
          setDisplayedContent('')
          setMessages(prev => [...prev, { role: 'agent', content, meta: data.meta }])
        }
      }, 12)
    } catch {
      setLoading(false)
      setMessages(prev => [...prev, { role: 'system', content: 'Error: could not reach demo endpoint.' }])
    }
  }

  function handleKey(e: React.KeyboardEvent) {
    if (e.key === 'Enter') send()
  }

  return (
    <div className="terminal" style={{ maxWidth: 720, width: '100%' }}>
      {/* Title bar */}
      <div className="terminal-bar" style={{ justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="t-dot" style={{ background: '#ff5f57' }} />
          <span className="t-dot" style={{ background: '#febc2e' }} />
          <span className="t-dot" style={{ background: '#28c840' }} />
        </div>
        <span style={{ color: 'var(--muted)', fontSize: 12 }}>demo-agent · POST /v1/agents/demo/run</span>
        <button
          onClick={() => {
            setMessages([{ role: 'system', content: 'Connected to demo-agent · free · AgentPort v0.1.0' }])
            setDisplayedContent('')
            setExpandedReceipt(null)
          }}
          style={{ background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', fontSize: 12 }}
        >
          clear
        </button>
      </div>

      {/* Body — scrollable, isolated from page */}
      <div
        ref={bodyRef}
        style={{
          padding: '20px 24px',
          minHeight: 360,
          maxHeight: 480,
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        {messages.map((m, i) => (
          <div key={i}>
            {m.role === 'system' && (
              <div style={{ color: 'var(--muted)', fontSize: 12, borderLeft: '2px solid var(--border)', paddingLeft: 10 }}>
                {m.content}
              </div>
            )}
            {m.role === 'user' && (
              <div style={{ display: 'flex', gap: 10 }}>
                <span className="t-prompt">›</span>
                <span style={{ color: 'var(--text)' }}>{m.content}</span>
              </div>
            )}
            {m.role === 'agent' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ color: 'var(--text)', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>{m.content}</div>
                {m.meta && (
                  <div style={{ marginTop: 4, padding: '10px 14px', background: 'var(--amber-dim)', border: '1px solid rgba(201,138,58,0.15)', borderRadius: 6, fontSize: 12 }}>
                    <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                      <span style={{ color: 'var(--amber)' }}>✓ Verified</span>
                      <span className="t-dim">call_id: <span style={{ color: 'var(--blue)' }}>{m.meta.callId.slice(0, 8)}…</span></span>
                      <span className="t-dim">{m.meta.durationMs}ms</span>
                      <button
                        onClick={() => setExpandedReceipt(expandedReceipt === m.meta!.receipt ? null : m.meta!.receipt)}
                        style={{ background: 'none', border: 'none', color: 'var(--text-dim)', cursor: 'pointer', fontSize: 12, padding: 0 }}
                      >
                        {expandedReceipt === m.meta.receipt ? '▾ hide receipt' : '▸ show receipt'}
                      </button>
                    </div>
                    {expandedReceipt === m.meta.receipt && (() => {
                      const r = decodeReceipt(m.meta!.receipt)
                      return r ? (
                        <div style={{ borderTop: '1px solid var(--border)', paddingTop: 8, marginTop: 6, display: 'flex', flexDirection: 'column', gap: 3 }}>
                          {Object.entries(r).map(([k, v]) => (
                            <div key={k} style={{ display: 'flex', gap: 8 }}>
                              <span className="t-key" style={{ minWidth: 110 }}>{k}</span>
                              <span style={{ color: 'var(--text-dim)', wordBreak: 'break-all' }}>{String(v)}</span>
                            </div>
                          ))}
                        </div>
                      ) : null
                    })()}
                  </div>
                )}
              </div>
            )}
          </div>
        ))}

        {(loading || isTyping) && (
          <div style={{ color: 'var(--text)', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
            {loading ? (
              <span style={{ color: 'var(--muted)', display: 'inline-block', animation: 'blink 1s step-end infinite' }}>▋</span>
            ) : (
              <>{displayedContent}<span className="t-cursor" /></>
            )}
          </div>
        )}
      </div>

      {/* Suggestions */}
      {messages.length <= 1 && (
        <div style={{ padding: '0 24px 12px', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {SUGGESTIONS.map(s => (
            <button
              key={s}
              onClick={() => send(s)}
              style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 6, padding: '5px 10px', fontSize: 11.5, color: 'var(--text-dim)', cursor: 'pointer', transition: 'all 0.15s' }}
              onMouseEnter={e => { (e.target as HTMLElement).style.borderColor = 'var(--green)'; (e.target as HTMLElement).style.color = 'var(--green)' }}
              onMouseLeave={e => { (e.target as HTMLElement).style.borderColor = 'var(--border)'; (e.target as HTMLElement).style.color = 'var(--text-dim)' }}
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div style={{ padding: '12px 24px 20px', borderTop: '1px solid var(--border)', display: 'flex', gap: 10, alignItems: 'center' }}>
        <span className="t-prompt" style={{ fontSize: 16, lineHeight: 1 }}>›</span>
        <input
          ref={inputRef}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Ask about AgentPort, x402 payments, AGNP, AI agents, receipts…"
          disabled={loading || isTyping}
          style={{
            flex: 1, background: 'none', border: 'none', outline: 'none',
            color: 'var(--text)', fontFamily: 'inherit', fontSize: 13,
            opacity: loading || isTyping ? 0.5 : 1,
          }}
          autoFocus
        />
        <button
          onClick={() => send()}
          disabled={!input.trim() || loading || isTyping}
          style={{
            background: input.trim() && !loading && !isTyping ? 'var(--green)' : 'var(--surface2)',
            color: input.trim() && !loading && !isTyping ? '#050a0f' : 'var(--muted)',
            border: 'none', borderRadius: 6, padding: '6px 12px', fontSize: 12,
            cursor: input.trim() && !loading && !isTyping ? 'pointer' : 'default',
            transition: 'all 0.15s', fontWeight: 600,
          }}
        >
          Run ↵
        </button>
      </div>
    </div>
  )
}
