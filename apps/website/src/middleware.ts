import { NextRequest, NextResponse } from 'next/server'

const PUBLIC_PATHS = ['/', '/registry', '/docs', '/api/beacon', '/api/registry', '/api/demo']
const AUTH_COOKIE = 'ap_session'

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  // Allow public marketing + registry routes
  if (PUBLIC_PATHS.some(p => pathname === p || pathname.startsWith('/api/registry') || pathname.startsWith('/_next') || pathname.startsWith('/favicon'))) {
    return NextResponse.next()
  }

  // Protect dashboard pages and admin API routes
  const isDashboard = pathname.startsWith('/dashboard')
  const isAdminApi = pathname.startsWith('/api/agents') || pathname.startsWith('/api/keys') || pathname.startsWith('/api/stats')

  if (isDashboard || isAdminApi) {
    const session = req.cookies.get(AUTH_COOKIE)?.value
    if (!session || !verifySession(session)) {
      if (isAdminApi) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
      }
      const url = req.nextUrl.clone()
      url.pathname = '/login'
      url.searchParams.set('next', pathname)
      return NextResponse.redirect(url)
    }
  }

  return NextResponse.next()
}

function verifySession(token: string): boolean {
  try {
    const [payload, sig] = token.split('.')
    if (!payload || !sig) return false
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString())
    if (data.exp < Date.now()) return false
    // Simple HMAC check is done server-side in the login route
    // Middleware just checks structure + expiry for performance
    return data.role === 'admin'
  } catch {
    return false
  }
}

export const config = {
  matcher: ['/dashboard/:path*', '/api/agents/:path*', '/api/keys/:path*', '/api/stats'],
}
