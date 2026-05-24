'use client'

import { useState, useRef } from 'react'

export function CodeBlock({ lang, children }: { lang?: string; children: React.ReactNode }) {
  const [copied, setCopied] = useState(false)
  const preRef = useRef<HTMLPreElement>(null)

  function copy() {
    const text = preRef.current?.textContent ?? ''
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  return (
    <div style={{ marginBottom: 24, borderRadius: 10, overflow: 'hidden', border: '1px solid var(--border)' }}>
      <div style={{
        background: 'var(--surface)',
        borderBottom: '1px solid var(--border)',
        padding: '7px 14px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <span style={{
          fontSize: 11, fontFamily: 'var(--font-mono, ui-monospace)',
          color: 'var(--muted)', letterSpacing: '0.06em',
          textTransform: 'uppercase',
        }}>
          {lang ?? 'code'}
        </span>
        <button
          onClick={copy}
          style={{
            background: copied ? 'var(--amber-dim)' : 'transparent',
            border: '1px solid',
            borderColor: copied ? 'rgba(201,138,58,0.3)' : 'var(--border)',
            borderRadius: 5, padding: '3px 10px',
            fontSize: 11, color: copied ? 'var(--amber)' : 'var(--muted)',
            cursor: 'pointer', transition: 'all 0.15s', fontFamily: 'inherit',
          }}
        >
          {copied ? '✓ Copied' : 'Copy'}
        </button>
      </div>
      <pre
        ref={preRef}
        style={{
          background: '#0a0a09',
          padding: '18px 22px',
          fontFamily: 'var(--font-mono, ui-monospace)',
          fontSize: 12.5,
          lineHeight: 1.85,
          overflowX: 'auto',
          margin: 0,
          color: '#a0b8c4',
        }}
      >
        {children}
      </pre>
    </div>
  )
}
