import type { Metadata } from 'next'
import Link from 'next/link'
import './globals.css'

export const metadata: Metadata = {
  title: 'AgentPort',
  description: 'Open gateway for autonomous agent APIs',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ minHeight: '100vh' }}>
        <nav style={{
          borderBottom: '1px solid var(--border)',
          padding: '0 24px',
          height: '52px',
          display: 'flex',
          alignItems: 'center',
          gap: '32px',
          background: 'var(--surface)',
        }}>
          <Link href="/" style={{ color: 'var(--green)', fontWeight: 700, fontSize: 16, textDecoration: 'none', letterSpacing: '-0.02em' }}>
            AgentPort
          </Link>
          <div style={{ display: 'flex', gap: '24px', marginLeft: 8 }}>
            {[
              { href: '/', label: 'Overview' },
              { href: '/agents', label: 'Agents' },
              { href: '/keys', label: 'Keys' },
              { href: '/explorer', label: 'Explorer' },
            ].map(({ href, label }) => (
              <Link key={href} href={href} style={{ color: 'var(--text-dim)', textDecoration: 'none', fontSize: 13 }}>
                {label}
              </Link>
            ))}
          </div>
          <div style={{ marginLeft: 'auto', color: 'var(--muted)', fontSize: 11 }}>
            v0.1.0 · Built for Hermes
          </div>
        </nav>
        <main style={{ padding: '32px 24px', maxWidth: 1100, margin: '0 auto' }}>
          {children}
        </main>
      </body>
    </html>
  )
}
