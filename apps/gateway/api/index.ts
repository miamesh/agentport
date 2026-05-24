import type { IncomingMessage, ServerResponse } from 'http'
import Fastify from 'fastify'
import cors from '@fastify/cors'
import { initDb } from '../src/db'
import { agentRoutes } from '../src/routes/agents'
import { adminRoutes } from '../src/routes/admin'
import { config } from '../src/config'

const app = Fastify({ logger: false })
let ready = false

async function ensureReady() {
  if (ready) return
  const allowedOrigin = process.env.WEBSITE_URL ? [process.env.WEBSITE_URL, 'http://localhost:3000', 'http://localhost:3002'] : true
  await app.register(cors, { origin: allowedOrigin })
  await initDb()
  await app.register(agentRoutes)
  await app.register(adminRoutes)
  app.get('/health', async () => ({ status: 'ok', version: '0.1.0', name: 'AgentPort' }))
  await app.ready()
  ready = true
}

// Suppress unused-var warning — config is referenced for side-effects (env validation)
void config

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  await ensureReady()
  app.server.emit('request', req, res)
}
