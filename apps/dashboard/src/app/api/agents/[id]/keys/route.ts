import { NextRequest, NextResponse } from 'next/server'

const GW = process.env.GATEWAY_URL || 'http://localhost:4000'
const SECRET = process.env.ADMIN_SECRET || 'dev-secret'
const h = { 'X-Admin-Secret': SECRET, 'Content-Type': 'application/json' }

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const res = await fetch(`${GW}/admin/agents/${id}/keys`, { headers: h, cache: 'no-store' })
  return NextResponse.json(await res.json())
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const body = await req.json()
  const res = await fetch(`${GW}/admin/agents/${id}/keys`, { method: 'POST', headers: h, body: JSON.stringify(body) })
  return NextResponse.json(await res.json(), { status: res.status })
}
