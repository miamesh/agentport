'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { Logo } from '@/components/Logo'

const NAV = [
  { href: '/#demo', label: 'Demo' },
  { href: '/registry', label: 'Registry' },
  { href: '/docs', label: 'Docs' },
  { href: '/dashboard', label: 'Dashboard' },
]

export default function SiteNav() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  function isActive(href: string) {
    if (href.startsWith('/#')) return false
    return pathname === href || pathname.startsWith(href + '/')
  }

  return (
    <>
      <nav>
        <div className="container" style={{ height: 64, display: 'flex', alignItems: 'center', gap: 40 }}>
          <Link href="/" onClick={() => setOpen(false)} style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', flexShrink: 0 }}>
            <Logo />
            <span style={{ color: 'var(--text)', fontWeight: 700, fontSize: 15.5, letterSpacing: '-0.025em' }}>AgentPort</span>
          </Link>

          <div className="site-nav-links" style={{ display: 'flex', gap: 2, marginLeft: 8 }}>
            {NAV.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                style={{
                  color: isActive(href) ? 'var(--text)' : 'var(--text-dim)',
                  textDecoration: 'none', fontSize: 14,
                  padding: '6px 12px', borderRadius: 7,
                  transition: 'color 0.15s',
                  background: isActive(href) ? 'var(--surface)' : 'transparent',
                }}
              >
                {label}
              </Link>
            ))}
          </div>

          <div style={{ marginLeft: 'auto', display: 'flex', gap: 12, alignItems: 'center' }}>
            <div className="site-nav-live" style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '5px 12px', background: 'var(--green-dim)', border: '1px solid rgba(93,153,102,0.18)', borderRadius: 20 }}>
              <span className="live-dot" />
              <span style={{ fontSize: 12, color: 'var(--green)', fontWeight: 500 }}>Live on Base</span>
            </div>
            <a href="https://github.com" className="btn btn-outline site-nav-github" style={{ padding: '7px 16px', fontSize: 13, gap: 6 }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" style={{ opacity: 0.8 }}>
                <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/>
              </svg>
              GitHub
            </a>
            <button
              className="site-nav-burger"
              onClick={() => setOpen(o => !o)}
              aria-label="Toggle menu"
            >
              {open ? (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
              )}
            </button>
          </div>
        </div>
      </nav>

      {open && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 98 }}>
          <div style={{ position: 'absolute', inset: 0 }} onClick={() => setOpen(false)} />
          <div style={{
            position: 'absolute', top: 65, left: 0, right: 0,
            background: 'var(--bg2)', borderBottom: '1px solid var(--border)',
            padding: '12px 16px 16px', display: 'flex', flexDirection: 'column', gap: 2,
            zIndex: 99,
          }}>
            {NAV.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                style={{
                  padding: '11px 14px', borderRadius: 8, fontSize: 15,
                  color: isActive(href) ? 'var(--amber)' : 'var(--text)',
                  textDecoration: 'none',
                  background: isActive(href) ? 'var(--amber-dim)' : 'transparent',
                  fontWeight: isActive(href) ? 600 : 400,
                }}
              >
                {label}
              </Link>
            ))}
            <div style={{ height: 1, background: 'var(--border)', margin: '8px 4px' }} />
            <a
              href="https://github.com"
              style={{ padding: '11px 14px', fontSize: 14, color: 'var(--text-dim)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 8, borderRadius: 8 }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/>
              </svg>
              GitHub
            </a>
          </div>
        </div>
      )}
    </>
  )
}
