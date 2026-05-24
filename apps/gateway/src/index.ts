import Fastify from 'fastify'
import cors from '@fastify/cors'
import { initDb } from './db'
import { agentRoutes } from './routes/agents'
import { adminRoutes } from './routes/admin'
import { config } from './config'

const app = Fastify({
  logger: { level: config.NODE_ENV === 'development' ? 'info' : 'warn' },
})

async function main() {
  await app.register(cors, { origin: true })

  await initDb()

  await app.register(agentRoutes)
  await app.register(adminRoutes)

  app.get('/health', async () => ({
    status: 'ok',
    version: '0.1.0',
    name: 'AgentPort',
  }))

  await app.listen({ port: config.PORT, host: '0.0.0.0' })
  console.log(`\n  AgentPort gateway → http://localhost:${config.PORT}`)
  console.log(`  Admin secret     → ${config.ADMIN_SECRET}\n`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
