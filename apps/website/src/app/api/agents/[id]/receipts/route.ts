import { NextRequest, NextResponse } from 'next/server'
import { gatewayPublicFetch } from '@/lib/gateway'

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const { searchParams } = req.nextUrl
    const qs = searchParams.toString()
    const res = await gatewayPublicFetch(`/v1/agents/${id}/receipts${qs ? `?${qs}` : ''}`)
    const data = await res.json()
    return NextResponse.json(data, { status: res.status })
  } catch {
    return NextResponse.json({ error: 'Gateway unreachable' }, { status: 502 })
  }
}
