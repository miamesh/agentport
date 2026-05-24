import { NextRequest, NextResponse } from 'next/server'

const GW = process.env.GATEWAY_URL || 'http://localhost:4000'
const SECRET = process.env.ADMIN_SECRET || 'dev-secret'
const headers = { 'X-Admin-Secret': SECRET, 'Content-Type': 'application/json' }

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const res = await fetch(`${GW}/admin/agents/${id}`, { method: 'DELETE', headers })
  return NextResponse.json(await res.json(), { status: res.status })
}
