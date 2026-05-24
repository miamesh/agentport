import { config } from '../config'

// ERC-20 Transfer event signature
const TRANSFER_TOPIC = '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef'

interface RpcResponse<T> { jsonrpc: string; id: number; result: T; error?: { message: string } }

interface Log {
  address: string
  topics: string[]
  data: string
  transactionHash: string
  blockNumber: string
}

interface TxReceipt {
  status: string
  logs: Log[]
  to: string
}

// Cache verified tx hashes to avoid duplicate RPC calls
const verifiedTxs = new Set<string>()

export async function verifyX402Payment(txHash: string, requiredAmount: string): Promise<boolean> {
  if (!config.PAYMENT_WALLET) return false
  if (!txHash.startsWith('0x') || txHash.length !== 66) return false

  // Prevent replay attacks — each tx can only authorize one call
  if (verifiedTxs.has(txHash)) return false

  try {
    const receipt = await getTransactionReceipt(txHash)
    if (!receipt || receipt.status !== '0x1') return false

    const transferLog = receipt.logs.find(log =>
      log.address.toLowerCase() === config.HERMESOS_TOKEN.toLowerCase() &&
      log.topics[0] === TRANSFER_TOPIC &&
      log.topics.length === 3
    )
    if (!transferLog) return false

    // topics[2] is the `to` address (padded to 32 bytes)
    const toAddress = '0x' + transferLog.topics[2].slice(26)
    if (toAddress.toLowerCase() !== config.PAYMENT_WALLET.toLowerCase()) return false

    // data is the amount (uint256, big-endian hex)
    const amountHex = transferLog.data
    const amount = BigInt(amountHex)
    const required = parseHermesos(requiredAmount)
    if (amount < required) return false

    verifiedTxs.add(txHash)
    return true
  } catch {
    return false
  }
}

async function getTransactionReceipt(txHash: string): Promise<TxReceipt | null> {
  const body = JSON.stringify({
    jsonrpc: '2.0', id: 1,
    method: 'eth_getTransactionReceipt',
    params: [txHash],
  })

  const res = await fetch(config.BASE_RPC_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
  })

  const json = await res.json() as RpcResponse<TxReceipt | null>
  if (json.error) throw new Error(json.error.message)
  return json.result
}

// Convert human-readable HERMESOS amount to wei (18 decimals)
function parseHermesos(amount: string): bigint {
  const [int, dec = ''] = amount.split('.')
  const decimals = 18
  const intPart = BigInt(int || '0')
  const decPart = BigInt(dec.padEnd(decimals, '0').slice(0, decimals))
  return intPart * BigInt(10 ** decimals) + decPart
}
