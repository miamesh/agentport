import { NextRequest, NextResponse } from 'next/server'
import { createHmac } from 'crypto'

const DASHBOARD_PASSWORD = process.env.DASHBOARD_PASSWORD ?? 'changeme'
const SIGNING_KEY = process.env.ADMIN_SECRET ?? 'dev-secret'
const AUTH_COOKIE = 'ap_session'
const TTL_MS = 1000 * 60 * 60 * 24 * 7 // 7 days

function makeToken(): string {
  const payload = Buffer.from(JSON.stringify({ role: 'admin', exp: Date.now() + TTL_MS })).toString('base64url')
  const sig = createHmac('sha256', SIGNING_KEY).update(payload).digest('base64url')
  return `${payload}.${sig}`
}

function verifyToken(token: string): boolean {
  try {
    const [payload, sig] = token.split('.')
    if (!payload || !sig) return false
    const expected = createHmac('sha256', SIGNING_KEY).update(payload).digest('base64url')
    if (sig !== expected) return false
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString())
    return data.exp > Date.now()
  } catch { return false }
}

export async function POST(req: NextRequest) {
  const { password } = await req.json()
  if (password !== DASHBOARD_PASSWORD) {
    return NextResponse.json({ error: 'Invalid password' }, { status: 401 })
  }
  const token = makeToken()
  const res = NextResponse.json({ ok: true })
  res.cookies.set(AUTH_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: TTL_MS / 1000,
    path: '/',
  })
  return res
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true })
  res.cookies.delete(AUTH_COOKIE)
  return res
}

