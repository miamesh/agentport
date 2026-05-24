import { NextRequest, NextResponse } from 'next/server'

const GW = process.env.GATEWAY_URL || 'http://localhost:4000'
const SECRET = process.env.ADMIN_SECRET || 'dev-secret'
const headers = { 'X-Admin-Secret': SECRET }

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ key: string }> }) {
  const { key } = await params
  const res = await fetch(`${GW}/admin/keys/${key}`, { method: 'DELETE', headers })
  return NextResponse.json(await res.json(), { status: res.status })
}
