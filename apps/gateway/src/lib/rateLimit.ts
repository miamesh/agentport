interface Bucket {
  count: number
  resetAt: number
}

const buckets = new Map<string, Bucket>()

export function checkRateLimit(key: string, maxPerHour: number): boolean {
  const now = Date.now()
  const bucket = buckets.get(key)

  if (!bucket || bucket.resetAt < now) {
    buckets.set(key, { count: 1, resetAt: now + 3_600_000 })
    return true
  }

  if (bucket.count >= maxPerHour) return false
  bucket.count++
  return true
}

export function getRateLimitStatus(key: string, maxPerHour: number) {
  const now = Date.now()
  const bucket = buckets.get(key)

  if (!bucket || bucket.resetAt < now) {
    return { remaining: maxPerHour, resetAt: now + 3_600_000 }
  }

  return {
    remaining: Math.max(0, maxPerHour - bucket.count),
    resetAt: bucket.resetAt,
  }
}

// Clean up expired buckets every 10 minutes
setInterval(() => {
  const now = Date.now()
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt < now) buckets.delete(key)
  }
}, 600_000).unref()
