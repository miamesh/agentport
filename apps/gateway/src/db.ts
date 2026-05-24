import { createClient, type Client, type InStatement } from '@libsql/client'
import { config } from './config'

let client: Client

export function getDb(): Client {
  if (!client) throw new Error('DB not initialized — call initDb() first')
  return client
}

export async function initDb(): Promise<void> {
  client = createClient({
    url: config.DB_URL,
    ...(config.DB_AUTH_TOKEN ? { authToken: config.DB_AUTH_TOKEN } : {}),
  })

  // WAL mode only for local file (not remote Turso)
  if (!config.DB_URL.startsWith('libsql://') && !config.DB_URL.startsWith('https://')) {
    await client.execute('PRAGMA journal_mode = WAL')
    await client.execute('PRAGMA foreign_keys = ON')
  }

  await client.executeMultiple(`
    CREATE TABLE IF NOT EXISTS agents (
      id           TEXT PRIMARY KEY,
      name         TEXT NOT NULL,
      hermes_url   TEXT NOT NULL,
      hermes_path  TEXT NOT NULL DEFAULT '/api/chat',
      description  TEXT NOT NULL DEFAULT '',
      is_public    INTEGER NOT NULL DEFAULT 0,
      pricing_mode TEXT NOT NULL DEFAULT 'free',
      price_per_call TEXT NOT NULL DEFAULT '0',
      created_at   INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS api_keys (
      key                  TEXT PRIMARY KEY,
      agent_id             TEXT NOT NULL,
      label                TEXT NOT NULL DEFAULT '',
      rate_limit_per_hour  INTEGER NOT NULL DEFAULT 100,
      is_active            INTEGER NOT NULL DEFAULT 1,
      created_at           INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS calls (
      id            TEXT PRIMARY KEY,
      agent_id      TEXT NOT NULL,
      api_key       TEXT,
      request_hash  TEXT NOT NULL,
      response_hash TEXT NOT NULL DEFAULT '',
      receipt_hash  TEXT NOT NULL,
      status_code   INTEGER NOT NULL DEFAULT 0,
      duration_ms   INTEGER NOT NULL DEFAULT 0,
      paid_amount   TEXT NOT NULL DEFAULT '0',
      payment_tx    TEXT NOT NULL DEFAULT '',
      created_at    INTEGER NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_calls_agent   ON calls(agent_id);
    CREATE INDEX IF NOT EXISTS idx_calls_created ON calls(created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_calls_receipt ON calls(receipt_hash);
    CREATE INDEX IF NOT EXISTS idx_keys_agent    ON api_keys(agent_id);
  `)
}

// Synchronous-style wrappers so existing route code needs minimal changes
export async function dbGet<T = Record<string, unknown>>(sql: string, args: (string | number | null)[] = []): Promise<T | undefined> {
  const result = await client.execute({ sql, args })
  return result.rows[0] as T | undefined
}

export async function dbAll<T = Record<string, unknown>>(sql: string, args: (string | number | null)[] = []): Promise<T[]> {
  const result = await client.execute({ sql, args })
  return result.rows as T[]
}

export async function dbRun(sql: string, args: (string | number | null)[] = []): Promise<void> {
  await client.execute({ sql, args })
}

export async function dbBatch(statements: InStatement[]): Promise<void> {
  await client.batch(statements, 'write')
}
