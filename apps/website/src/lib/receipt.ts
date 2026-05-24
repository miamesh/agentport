import { createHash } from 'crypto'

export interface Receipt {
  v: string
  callId: string
  agentId: string
  timestamp: number
  requestHash: string
  responseHash: string
  receiptHash: string
}

export function sha256(content: string): string {
  return createHash('sha256').update(content).digest('hex')
}

export function generateReceipt(params: {
  callId: string
  agentId: string
  requestBody: string
  responseBody: string
  timestamp: number
}): Receipt {
  const requestHash = sha256(params.requestBody)
  const responseHash = sha256(params.responseBody)
  const receiptHash = sha256(
    `${params.callId}:${params.agentId}:${params.timestamp}:${requestHash}:${responseHash}`
  )
  return { v: '1', callId: params.callId, agentId: params.agentId, timestamp: params.timestamp, requestHash, responseHash, receiptHash }
}

export function encodeReceipt(r: Receipt): string {
  return Buffer.from(JSON.stringify(r)).toString('base64url')
}

export function verifyReceipt(r: Receipt): boolean {
  const expected = sha256(`${r.callId}:${r.agentId}:${r.timestamp}:${r.requestHash}:${r.responseHash}`)
  return expected === r.receiptHash
}
