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

  return {
    v: '1',
    callId: params.callId,
    agentId: params.agentId,
    timestamp: params.timestamp,
    requestHash,
    responseHash,
    receiptHash,
  }
}

export function encodeReceipt(receipt: Receipt): string {
  return Buffer.from(JSON.stringify(receipt)).toString('base64url')
}

export function decodeReceipt(encoded: string): Receipt {
  return JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'))
}

export function verifyReceipt(receipt: Receipt): boolean {
  const expected = sha256(
    `${receipt.callId}:${receipt.agentId}:${receipt.timestamp}:${receipt.requestHash}:${receipt.responseHash}`
  )
  return expected === receipt.receiptHash
}
