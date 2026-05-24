import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  try {
    const { url } = await req.json()
    if (!url || typeof url !== 'string') {
      return NextResponse.json({ error: 'url required' }, { status: 400 })
    }
    // Validate it's an http/https URL
    const parsed = new URL(url)
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return NextResponse.json({ ok: false }, { status: 400 })
    }
    // Try /health endpoint first, then root
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 5000)
    try {
      const r = await fetch(`${url.replace(/\/$/, '')}/health`, { signal: controller.signal })
      clearTimeout(timeout)
      return NextResponse.json({ ok: r.ok, status: r.status })
    } catch {
      clearTimeout(timeout)
      // Try root as fallback
      const r2 = await fetch(url, { signal: AbortSignal.timeout(5000) })
      return NextResponse.json({ ok: r2.ok || r2.status < 500, status: r2.status })
    }
  } catch {
    return NextResponse.json({ ok: false }, { status: 200 })
  }
}
