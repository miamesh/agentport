import { NextRequest, NextResponse } from 'next/server'
import { gatewayFetch } from '@/lib/gateway'

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ key: string }> }) {
  try {
    const { key } = await params
    const res = await gatewayFetch(`/admin/keys/${key}`, { method: 'DELETE' })
    const data = await res.json()
    return NextResponse.json(data, { status: res.status })
  } catch {
    return NextResponse.json({ error: 'Gateway unreachable' }, { status: 502 })
  }
}
