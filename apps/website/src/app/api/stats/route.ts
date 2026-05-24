import { NextResponse } from 'next/server'
import { gatewayFetch } from '@/lib/gateway'

export async function GET() {
  try {
    const res = await gatewayFetch('/admin/stats')
    const data = await res.json()
    return NextResponse.json(data, { status: res.status })
  } catch {
    return NextResponse.json({ error: 'Gateway unreachable' }, { status: 502 })
  }
}
