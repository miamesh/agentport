import { NextRequest, NextResponse } from 'next/server'

const GW = process.env.GATEWAY_URL || 'http://localhost:4000'
const SECRET = process.env.ADMIN_SECRET || 'dev-secret'
const headers = { 'X-Admin-Secret': SECRET, 'Content-Type': 'application/json' }

export async function GET() {
  const res = await fetch(`${GW}/admin/agents`, { headers, cache: 'no-store' })
  return NextResponse.json(await res.json())
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const res = await fetch(`${GW}/admin/agents`, { method: 'POST', headers, body: JSON.stringify(body) })
  return NextResponse.json(await res.json(), { status: res.status })
}
