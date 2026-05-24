import { NextRequest, NextResponse } from 'next/server'
import { gatewayFetch } from '@/lib/gateway'

export async function GET() {
  try {
    const res = await gatewayFetch('/admin/agents')
    const data = await res.json()
    return NextResponse.json(data, { status: res.status })
  } catch {
    return NextResponse.json({ error: 'Gateway unreachable' }, { status: 502 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const res = await gatewayFetch('/admin/agents', { method: 'POST', body: JSON.stringify(body) })
    const data = await res.json()
    return NextResponse.json(data, { status: res.status })
  } catch {
    return NextResponse.json({ error: 'Gateway unreachable' }, { status: 502 })
  }
}
