import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify'
import { randomUUID, randomBytes } from 'crypto'
import { dbGet, dbAll, dbRun } from '../db'
import { config } from '../config'
import { pushToRegistry } from '../lib/beacon'

function requireAdmin(req: FastifyRequest, reply: FastifyReply): boolean {
  if (req.headers['x-admin-secret'] !== config.ADMIN_SECRET) {
    reply.status(401).send({ error: 'Unauthorized' })
    return false
  }
  return true
}

function generateApiKey(): string {
  return `ap_${randomBytes(24).toString('base64url')}`
}

export async function adminRoutes(app: FastifyInstance) {
  // POST /admin/agents
  app.post<{ Body: { name: string; hermesUrl: string; hermesPath?: string; description?: string; isPublic?: boolean; pricingMode?: string; pricePerCall?: string } }>(
    '/admin/agents',
    async (request, reply) => {
      if (!requireAdmin(request, reply)) return
      const { name, hermesUrl, hermesPath = '/api/chat', description = '', isPublic = false, pricingMode = 'free', pricePerCall = '0' } = request.body
      if (!name?.trim() || !hermesUrl?.trim()) return reply.status(400).send({ error: 'name and hermesUrl are required' })

      const id = randomUUID().slice(0, 8)
      await dbRun(
        `INSERT INTO agents (id, name, hermes_url, hermes_path, description, is_public, pricing_mode, price_per_call, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [id, name.trim(), hermesUrl.trim(), hermesPath, description, isPublic ? 1 : 0, pricingMode, pricePerCall, Date.now()]
      )
      if (isPublic) pushToRegistry({ name: name.trim(), description, pricingMode, pricePerCall, agentId: id })
      return reply.status(201).send({ agentId: id, name: name.trim(), endpoint: `/v1/agents/${id}/run` })
    }
  )

  // PATCH /admin/agents/:agentId
  app.patch<{ Params: { agentId: string }; Body: { name?: string; hermesUrl?: string; hermesPath?: string; description?: string; isPublic?: boolean; pricingMode?: string; pricePerCall?: string } }>(
    '/admin/agents/:agentId',
    async (request, reply) => {
      if (!requireAdmin(request, reply)) return
      const { agentId } = request.params
      const agent = await dbGet('SELECT id FROM agents WHERE id = ?', [agentId])
      if (!agent) return reply.status(404).send({ error: 'Agent not found' })

      const f = request.body
      const updates: string[] = []
      const values: (string | number | null)[] = []
      if (f.name !== undefined)        { updates.push('name = ?');          values.push(f.name) }
      if (f.hermesUrl !== undefined)   { updates.push('hermes_url = ?');    values.push(f.hermesUrl) }
      if (f.hermesPath !== undefined)  { updates.push('hermes_path = ?');   values.push(f.hermesPath) }
      if (f.description !== undefined) { updates.push('description = ?');   values.push(f.description) }
      if (f.isPublic !== undefined)    { updates.push('is_public = ?');     values.push(f.isPublic ? 1 : 0) }
      if (f.pricingMode !== undefined) { updates.push('pricing_mode = ?');  values.push(f.pricingMode) }
      if (f.pricePerCall !== undefined){ updates.push('price_per_call = ?');values.push(f.pricePerCall) }
      if (updates.length === 0) return reply.status(400).send({ error: 'No fields to update' })

      values.push(agentId)
      await dbRun(`UPDATE agents SET ${updates.join(', ')} WHERE id = ?`, values)
      return reply.send({ updated: true })
    }
  )

  // DELETE /admin/agents/:agentId
  app.delete<{ Params: { agentId: string } }>('/admin/agents/:agentId', async (request, reply) => {
    if (!requireAdmin(request, reply)) return
    await dbRun('DELETE FROM api_keys WHERE agent_id = ?', [request.params.agentId])
    await dbRun('DELETE FROM agents WHERE id = ?', [request.params.agentId])
    return reply.send({ deleted: true })
  })

  // GET /admin/agents
  app.get('/admin/agents', async (request, reply) => {
    if (!requireAdmin(request, reply)) return
    const agents = await dbAll('SELECT * FROM agents ORDER BY created_at DESC')
    return reply.send({ agents })
  })

  // POST /admin/agents/:agentId/keys
  app.post<{ Params: { agentId: string }; Body: { label?: string; rateLimitPerHour?: number } }>(
    '/admin/agents/:agentId/keys',
    async (request, reply) => {
      if (!requireAdmin(request, reply)) return
      const { agentId } = request.params
      const { label = '', rateLimitPerHour = 100 } = request.body ?? {}
      const agent = await dbGet('SELECT id FROM agents WHERE id = ?', [agentId])
      if (!agent) return reply.status(404).send({ error: 'Agent not found' })

      const key = generateApiKey()
      await dbRun(
        `INSERT INTO api_keys (key, agent_id, label, rate_limit_per_hour, is_active, created_at) VALUES (?, ?, ?, ?, 1, ?)`,
        [key, agentId, label, rateLimitPerHour, Date.now()]
      )
      return reply.status(201).send({ key, agentId, label, rateLimitPerHour })
    }
  )

  // GET /admin/agents/:agentId/keys
  app.get<{ Params: { agentId: string } }>('/admin/agents/:agentId/keys', async (request, reply) => {
    if (!requireAdmin(request, reply)) return
    const keys = await dbAll(
      'SELECT key, label, rate_limit_per_hour, is_active, created_at FROM api_keys WHERE agent_id = ? ORDER BY created_at DESC',
      [request.params.agentId]
    )
    return reply.send({ keys })
  })

  // DELETE /admin/keys/:key
  app.delete<{ Params: { key: string } }>('/admin/keys/:key', async (request, reply) => {
    if (!requireAdmin(request, reply)) return
    await dbRun('UPDATE api_keys SET is_active = 0 WHERE key = ?', [request.params.key])
    return reply.send({ revoked: true })
  })

  // GET /admin/stats
  app.get('/admin/stats', async (request, reply) => {
    if (!requireAdmin(request, reply)) return

    const [totalCallsRow, totalAgentsRow, totalKeysRow, successCallsRow, avgDurationRow, recentCalls, callsByAgent] = await Promise.all([
      dbGet<{ n: number }>('SELECT COUNT(*) as n FROM calls'),
      dbGet<{ n: number }>('SELECT COUNT(*) as n FROM agents'),
      dbGet<{ n: number }>('SELECT COUNT(*) as n FROM api_keys WHERE is_active = 1'),
      dbGet<{ n: number }>('SELECT COUNT(*) as n FROM calls WHERE status_code >= 200 AND status_code < 300'),
      dbGet<{ avg: number | null }>('SELECT AVG(duration_ms) as avg FROM calls'),
      dbAll('SELECT id, agent_id, status_code, duration_ms, receipt_hash, created_at FROM calls ORDER BY created_at DESC LIMIT 50'),
      dbAll('SELECT agent_id, COUNT(*) as total, AVG(duration_ms) as avg_ms FROM calls GROUP BY agent_id'),
    ])

    const totalCalls = totalCallsRow?.n ?? 0
    const successCalls = successCallsRow?.n ?? 0

    return reply.send({
      totalCalls,
      totalAgents: totalAgentsRow?.n ?? 0,
      totalKeys: totalKeysRow?.n ?? 0,
      successCalls,
      avgDurationMs: avgDurationRow?.avg ? Math.round(avgDurationRow.avg) : 0,
      successRate: totalCalls > 0 ? Math.round((successCalls / totalCalls) * 100) : 0,
      recentCalls,
      callsByAgent,
    })
  })
}
