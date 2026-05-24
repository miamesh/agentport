import { NextRequest, NextResponse } from 'next/server'
import { upsertAgent } from '@/lib/registry'

export async function POST(req: NextRequest) {
  const secret = req.headers.get('x-beacon-secret')
  if (process.env.REGISTRY_SECRET && secret !== process.env.REGISTRY_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await req.json()
  const { name, description, pricingMode, pricePerCall, gatewayUrl, agentId } = body

  if (!name || !gatewayUrl || !agentId) {
    return NextResponse.json({ error: 'name, gatewayUrl, agentId are required' }, { status: 400 })
  }

  upsertAgent({ name, description: description || '', pricingMode: pricingMode || 'free', pricePerCall: pricePerCall || '0', gatewayUrl, agentId })

  return NextResponse.json({ registered: true })
}
