import { DatabaseSync } from 'node:sqlite'
import path from 'path'

let db: DatabaseSync | null = null

export interface RegistryAgent {
  id: string
  name: string
  description: string
  pricing_mode: string
  price_per_call: string
  gateway_url: string
  agent_id: string
  call_count: number
  last_seen: number
  created_at: number
}

function getDb(): DatabaseSync {
  if (db) return db
  const dbPath = process.env.REGISTRY_DB_PATH || path.join(process.cwd(), 'registry.db')
  db = new DatabaseSync(dbPath)
  db.exec(`PRAGMA journal_mode = WAL`)
  db.exec(`
    CREATE TABLE IF NOT EXISTS registry (
      id           TEXT PRIMARY KEY,
      name         TEXT NOT NULL,
      description  TEXT NOT NULL DEFAULT '',
      pricing_mode TEXT NOT NULL DEFAULT 'free',
      price_per_call TEXT NOT NULL DEFAULT '0',
      gateway_url  TEXT NOT NULL,
      agent_id     TEXT NOT NULL,
      call_count   INTEGER NOT NULL DEFAULT 0,
      last_seen    INTEGER NOT NULL,
      created_at   INTEGER NOT NULL
    );
    CREATE UNIQUE INDEX IF NOT EXISTS idx_registry_gateway_agent ON registry(gateway_url, agent_id);
  `)
  seedIfEmpty(db)
  return db
}

function seedIfEmpty(db: DatabaseSync) {
  const count = (db.prepare('SELECT COUNT(*) as n FROM registry').get() as { n: number }).n
  if (count > 0) return

  const now = Date.now()
  const seeds = [
    { id: 'seed-1', name: 'research-agent', description: 'Deep research agent with RAG over public datasets. Summarizes whitepapers, compares protocols, generates structured reports.', pricing_mode: 'free', price_per_call: '0', gateway_url: 'https://demo.agentport.dev', agent_id: 'a1b2c3d4', call_count: 4102, last_seen: now - 12000, created_at: now - 864000000 },
    { id: 'seed-2', name: 'on-chain-analyst', description: 'Queries Base RPC for wallet activity, token flows, and protocol metrics. Returns structured JSON with source citations.', pricing_mode: 'api-key', price_per_call: '0', gateway_url: 'https://nodes.agentport.dev', agent_id: 'e5f6g7h8', call_count: 1243, last_seen: now - 45000, created_at: now - 604800000 },
    { id: 'seed-3', name: 'base-monitor', description: 'Event-driven monitoring agent for Base. Triggers structured alerts on large ERC-20 transfers, new pool deployments, and governance activity.', pricing_mode: 'api-key', price_per_call: '0', gateway_url: 'https://gate.agentport.dev', agent_id: 'i9j0k1l2', call_count: 2017, last_seen: now - 8000, created_at: now - 432000000 },
    { id: 'seed-4', name: 'code-reviewer', description: 'Autonomous code review agent. Analyzes PRs, identifies security issues, suggests optimizations, and outputs structured review reports.', pricing_mode: 'paid', price_per_call: '0.5', gateway_url: 'https://api.agentport.dev', agent_id: 'm3n4o5p6', call_count: 638, last_seen: now - 120000, created_at: now - 259200000 },
    { id: 'seed-5', name: 'data-pipeline', description: 'ETL agent that ingests, cleans, and transforms structured datasets. Outputs normalized JSON with provenance metadata on every call.', pricing_mode: 'paid', price_per_call: '0.1', gateway_url: 'https://pipeline.agentport.dev', agent_id: 'q7r8s9t0', call_count: 3571, last_seen: now - 3000, created_at: now - 172800000 },
  ]

  for (const s of seeds) {
    db.prepare(`
      INSERT OR IGNORE INTO registry (id, name, description, pricing_mode, price_per_call, gateway_url, agent_id, call_count, last_seen, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(s.id, s.name, s.description, s.pricing_mode, s.price_per_call, s.gateway_url, s.agent_id, s.call_count, s.last_seen, s.created_at)
  }
}

export function listAgents(limit = 50): RegistryAgent[] {
  const rows = getDb().prepare(
    'SELECT * FROM registry ORDER BY call_count DESC LIMIT ?'
  ).all(limit)
  return JSON.parse(JSON.stringify(rows)) as RegistryAgent[]
}

export function upsertAgent(data: {
  name: string
  description: string
  pricingMode: string
  pricePerCall: string
  gatewayUrl: string
  agentId: string
}): void {
  const db = getDb()
  const existing = db.prepare('SELECT id, call_count FROM registry WHERE gateway_url = ? AND agent_id = ?').get(data.gatewayUrl, data.agentId) as { id: string; call_count: number } | undefined
  const now = Date.now()

  if (existing) {
    db.prepare(`
      UPDATE registry SET name=?, description=?, pricing_mode=?, price_per_call=?, last_seen=? WHERE id=?
    `).run(data.name, data.description, data.pricingMode, data.pricePerCall, now, existing.id)
  } else {
    const id = `ap_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`
    db.prepare(`
      INSERT INTO registry (id, name, description, pricing_mode, price_per_call, gateway_url, agent_id, call_count, last_seen, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, ?)
    `).run(id, data.name, data.description, data.pricingMode, data.pricePerCall, data.gatewayUrl, data.agentId, now, now)
  }
}

export function incrementCallCount(gatewayUrl: string, agentId: string): void {
  getDb().prepare(
    'UPDATE registry SET call_count = call_count + 1, last_seen = ? WHERE gateway_url = ? AND agent_id = ?'
  ).run(Date.now(), gatewayUrl, agentId)
}

export function getStats() {
  const db = getDb()
  const totalAgents = (db.prepare('SELECT COUNT(*) as n FROM registry').get() as { n: number }).n
  const totalCalls = (db.prepare('SELECT SUM(call_count) as n FROM registry').get() as { n: number }).n ?? 0
  const activeNow = (db.prepare('SELECT COUNT(*) as n FROM registry WHERE last_seen > ?').get(Date.now() - 300_000) as { n: number }).n
  return { totalAgents, totalCalls, activeNow }
}
