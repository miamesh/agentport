const GATEWAY_URL = process.env.GATEWAY_URL || 'http://localhost:4000'
const ADMIN_SECRET = process.env.ADMIN_SECRET || 'dev-secret'

async function gw(path: string, init?: RequestInit) {
  const res = await fetch(`${GATEWAY_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      'X-Admin-Secret': ADMIN_SECRET,
      ...init?.headers,
    },
    next: { revalidate: 0 },
  })
  if (!res.ok) throw new Error(`Gateway error ${res.status}`)
  return res.json()
}

export interface Stats {
  totalCalls: number
  totalAgents: number
  totalKeys: number
  successCalls: number
  avgDurationMs: number
  successRate: number
  recentCalls: CallRow[]
  callsByAgent: { agent_id: string; total: number; avg_ms: number }[]
}

export interface AgentRow {
  id: string
  name: string
  hermes_url: string
  hermes_path: string
  description: string
  is_public: number
  pricing_mode: string
  price_per_call: string
  created_at: number
}

export interface CallRow {
  id: string
  agent_id: string
  receipt_hash: string
  request_hash: string
  response_hash: string
  status_code: number
  duration_ms: number
  created_at: number
}

export interface ApiKeyRow {
  key: string
  label: string
  rate_limit_per_hour: number
  is_active: number
  created_at: number
}

export const api = {
  stats: (): Promise<Stats> => gw('/admin/stats'),
  agents: (): Promise<{ agents: AgentRow[] }> => gw('/admin/agents'),
  keys: (agentId: string): Promise<{ keys: ApiKeyRow[] }> => gw(`/admin/agents/${agentId}/keys`),
  receipts: (agentId: string, limit = 30): Promise<{ receipts: CallRow[]; total: number }> =>
    gw(`/v1/agents/${agentId}/receipts?limit=${limit}`),
  publicAgents: (): Promise<{ agents: AgentRow[] }> =>
    fetch(`${GATEWAY_URL}/v1/agents`, { next: { revalidate: 60 } }).then((r) => r.json()),
}
