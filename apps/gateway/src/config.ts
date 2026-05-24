export const config = {
  PORT: Number(process.env.PORT) || 4000,
  ADMIN_SECRET: process.env.ADMIN_SECRET || 'dev-secret',
  // Turso: production — set TURSO_DB_URL + TURSO_AUTH_TOKEN
  // Local dev: file:agentport.db (libsql supports local SQLite)
  // Turso (persistent): set TURSO_DB_URL + TURSO_AUTH_TOKEN
  // Vercel fallback: libsql local file in /tmp (ephemeral but functional)
  DB_URL: process.env.TURSO_DB_URL || (process.env.DB_PATH ? `file:${process.env.DB_PATH}` : 'file:/tmp/agentport.db'),
  DB_AUTH_TOKEN: process.env.TURSO_AUTH_TOKEN || process.env.DB_AUTH_TOKEN || '',
  NODE_ENV: process.env.NODE_ENV || 'development',
  REGISTRY_URL: process.env.REGISTRY_URL || '',
  REGISTRY_SECRET: process.env.REGISTRY_SECRET || '',
  GATEWAY_PUBLIC_URL: process.env.GATEWAY_PUBLIC_URL || '',
  PAYMENT_WALLET: process.env.PAYMENT_WALLET || '',
  BASE_RPC_URL: process.env.BASE_RPC_URL || 'https://mainnet.base.org',
  HERMESOS_TOKEN: '0x95ccfd2b81a9667b0cc979992632f98fc853eba3',
}
