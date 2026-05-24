import { NextResponse } from 'next/server'
import { listAgents, getStats } from '@/lib/registry'

export async function GET() {
  const agents = listAgents(50)
  const stats = getStats()
  return NextResponse.json({ agents, stats }, { headers: { 'Cache-Control': 's-maxage=30, stale-while-revalidate' } })
}
