export function isOnline(lastSeen: number): boolean {
  return Date.now() - lastSeen < 300_000
}

export function relTime(ts: number): string {
  const diff = Date.now() - ts
  if (diff < 60_000)     return `${Math.floor(diff / 1000)}s ago`
  if (diff < 3_600_000)  return `${Math.floor(diff / 60_000)}m ago`
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`
  return `${Math.floor(diff / 86_400_000)}d ago`
}
