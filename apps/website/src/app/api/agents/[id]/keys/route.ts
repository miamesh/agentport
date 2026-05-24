import { NextRequest, NextResponse } from 'next/server'
import { gatewayFetch } from '@/lib/gateway'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const res = await gatewayFetch(`/admin/agents/${id}/keys`)
    const data = await res.json()
    return NextResponse.json(data, { status: res.status })
  } catch {
    return NextResponse.json({ error: 'Gateway unreachable' }, { status: 502 })
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await req.json()
    const res = await gatewayFetch(`/admin/agents/${id}/keys`, { method: 'POST', body: JSON.stringify(body) })
    const data = await res.json()
    return NextResponse.json(data, { status: res.status })
  } catch {
    return NextResponse.json({ error: 'Gateway unreachable' }, { status: 502 })
  }
}
