import Link from 'next/link'
import { Logo } from '@/components/Logo'
import SiteNav from '@/components/SiteNav'

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteNav />

      {children}

      <footer style={{ borderTop: '1px solid var(--border)', padding: '52px 0' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Logo size={20} />
            <span style={{ color: 'var(--muted)', fontSize: 13 }}>AgentPort — Open gateway for agent APIs</span>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            {[
              { label: 'GitHub', href: 'https://github.com' },
              { label: 'Registry', href: '/registry' },
              { label: 'Docs', href: '/docs' },
              { label: 'Dashboard', href: '/dashboard' },
            ].map(({ label, href }) => (
              <Link key={label} href={href} style={{ color: 'var(--muted)', textDecoration: 'none', fontSize: 13, padding: '4px 10px', borderRadius: 6 }}>{label}</Link>
            ))}
          </div>
        </div>
      </footer>
    </>
  )
}
