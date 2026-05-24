import type { FastifyInstance } from 'fastify'
import { randomUUID } from 'crypto'
import { dbGet, dbAll, dbRun } from '../db'
import { lookupApiKey } from '../middleware/apiKey'
import { callHermes } from '../lib/hermes'
import { generateReceipt, encodeReceipt, decodeReceipt, verifyReceipt } from '../lib/receipt'
import { checkRateLimit, getRateLimitStatus } from '../lib/rateLimit'
import { verifyX402Payment } from '../lib/x402'
import { config } from '../config'

interface AgentRow {
  id: string; name: string; hermes_url: string; hermes_path: string
  description: string; is_public: number; pricing_mode: string
  price_per_call: string; created_at: number
}

export async function agentRoutes(app: FastifyInstance) {
  // POST /v1/agents/:agentId/run
  app.post<{ Params: { agentId: string }; Body: Record<string, unknown> }>(
    '/v1/agents/:agentId/run',
    async (request, reply) => {
      const { agentId } = request.params

      const agent = await dbGet<AgentRow>('SELECT * FROM agents WHERE id = ?', [agentId])
      if (!agent) return reply.status(404).send({ error: 'Agent not found' })

      const apiKeyHeader = (request.headers['x-api-key'] as string | undefined)?.trim()
      const paymentTx = (request.headers['x-payment-tx'] as string | undefined)?.trim()

      if (agent.pricing_mode !== 'free') {
        let authorized = false

        // x402: verify on-chain HERMESOS payment
        if (paymentTx) {
          const ok = await verifyX402Payment(paymentTx, agent.price_per_call)
          if (ok) authorized = true
        }

        // api-key fallback
        if (!authorized && apiKeyHeader) {
          const keyRow = await lookupApiKey(apiKeyHeader, agentId)
          if (keyRow) {
            const allowed = checkRateLimit(apiKeyHeader, keyRow.rate_limit_per_hour)
            if (!allowed) {
              const status = getRateLimitStatus(apiKeyHeader, keyRow.rate_limit_per_hour)
              reply.headers({
                'X-RateLimit-Limit': String(keyRow.rate_limit_per_hour),
                'X-RateLimit-Remaining': '0',
                'X-RateLimit-Reset': String(Math.floor(status.resetAt / 1000)),
              })
              return reply.status(429).send({ error: 'Rate limit exceeded' })
            }
            const rlStatus = getRateLimitStatus(apiKeyHeader, keyRow.rate_limit_per_hour)
            reply.headers({
              'X-RateLimit-Limit': String(keyRow.rate_limit_per_hour),
              'X-RateLimit-Remaining': String(rlStatus.remaining),
              'X-RateLimit-Reset': String(Math.floor(rlStatus.resetAt / 1000)),
            })
            authorized = true
          }
        }

        if (!authorized) {
          reply.headers({
            'X-Payment-Required': 'true',
            'X-Price': `${agent.price_per_call} HERMESOS`,
            'X-Payment-Methods': 'api-key,x402',
            'X-Payment-Address': config.PAYMENT_WALLET || config.HERMESOS_TOKEN,
            'X-Payment-Token': config.HERMESOS_TOKEN,
            'X-Payment-Chain': 'base',
          })
          return reply.status(402).send({
            error: 'Payment required',
            pricing: {
              mode: agent.pricing_mode,
              pricePerCall: agent.price_per_call,
              currency: 'HERMESOS',
              methods: ['api-key', 'x402'],
              paymentAddress: config.PAYMENT_WALLET,
              tokenContract: config.HERMESOS_TOKEN,
              chain: 'base',
              chainId: 8453,
            },
          })
        }
      }

      const callId = randomUUID()
      const timestamp = Date.now()
      const requestBodyStr = JSON.stringify(request.body)

      const start = Date.now()
      const upstream = await callHermes(agent.hermes_url, agent.hermes_path, request.body)
      const durationMs = Date.now() - start

      const receipt = generateReceipt({ callId, agentId, requestBody: requestBodyStr, responseBody: upstream.body, timestamp })

      await dbRun(
        `INSERT INTO calls (id, agent_id, api_key, request_hash, response_hash, receipt_hash, status_code, duration_ms, payment_tx, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [callId, agentId, apiKeyHeader ?? null, receipt.requestHash, receipt.responseHash, receipt.receiptHash, upstream.status, durationMs, paymentTx ?? '', timestamp]
      )

      reply.headers({
        'X-AgentPort-Receipt': encodeReceipt(receipt),
        'X-AgentPort-Call-Id': callId,
        'X-AgentPort-Duration-Ms': String(durationMs),
      })

      let responseBody: unknown
      try { responseBody = JSON.parse(upstream.body) }
      catch { responseBody = { content: upstream.body } }

      return reply.status(upstream.status).send(responseBody)
    }
  )

  // GET /v1/agents
  app.get('/v1/agents', async (_req, reply) => {
    const agents = await dbAll(
      `SELECT id, name, description, pricing_mode, price_per_call, created_at FROM agents WHERE is_public = 1 ORDER BY created_at DESC`
    )
    return reply.send({ agents })
  })

  // GET /v1/agents/:agentId/receipts
  app.get<{ Params: { agentId: string }; Querystring: { limit?: string; page?: string } }>(
    '/v1/agents/:agentId/receipts',
    async (request, reply) => {
      const { agentId } = request.params
      const limit = Math.min(Number(request.query.limit) || 20, 100)
      const page = Math.max(Number(request.query.page) || 1, 1)
      const offset = (page - 1) * limit
      const receipts = await dbAll(
        `SELECT id, receipt_hash, request_hash, response_hash, status_code, duration_ms, created_at FROM calls WHERE agent_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?`,
        [agentId, limit, offset]
      )
      const row = await dbGet<{ n: number }>('SELECT COUNT(*) as n FROM calls WHERE agent_id = ?', [agentId])
      return reply.send({ receipts, total: row?.n ?? 0, page, limit })
    }
  )

  // POST /v1/receipts/verify
  app.post<{ Body: { receipt: string } }>('/v1/receipts/verify', async (request, reply) => {
    const { receipt: encoded } = request.body
    if (!encoded) return reply.status(400).send({ error: 'receipt field is required' })
    try {
      const receipt = decodeReceipt(encoded)
      const valid = verifyReceipt(receipt)
      const stored = await dbGet<{ id: string; status_code: number; duration_ms: number; created_at: number }>(
        'SELECT id, status_code, duration_ms, created_at FROM calls WHERE receipt_hash = ?',
        [receipt.receiptHash]
      )
      return reply.send({
        valid, receipt,
        onChain: stored
          ? { found: true, callId: stored.id, statusCode: stored.status_code, durationMs: stored.duration_ms, timestamp: stored.created_at }
          : { found: false },
      })
    } catch {
      return reply.status(400).send({ error: 'Invalid receipt encoding' })
    }
  })
}
