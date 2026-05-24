import { fetch } from 'undici'
import { config } from '../config'

export async function pushToRegistry(agent: {
  name: string
  description: string
  pricingMode: string
  pricePerCall: string
  agentId: string
}) {
  if (!config.REGISTRY_URL || !config.GATEWAY_PUBLIC_URL) return

  const payload = {
    ...agent,
    gatewayUrl: config.GATEWAY_PUBLIC_URL,
  }

  fetch(`${config.REGISTRY_URL}/api/beacon`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(config.REGISTRY_SECRET ? { 'X-Beacon-Secret': config.REGISTRY_SECRET } : {}),
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(5_000),
  }).catch(() => {})
}
