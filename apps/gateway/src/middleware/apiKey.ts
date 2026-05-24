import { dbGet } from '../db'

export interface ApiKeyRow {
  key: string
  agent_id: string
  label: string
  rate_limit_per_hour: number
  is_active: number
}

export async function lookupApiKey(key: string, agentId: string): Promise<ApiKeyRow | null> {
  const row = await dbGet<ApiKeyRow>(
    'SELECT * FROM api_keys WHERE key = ? AND agent_id = ? AND is_active = 1',
    [key, agentId]
  )
  return row ?? null
}
