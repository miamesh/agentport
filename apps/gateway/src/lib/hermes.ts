import { fetch } from 'undici'

export interface HermesCallResult {
  status: number
  body: string
  ok: boolean
}

export async function callHermes(
  hermesUrl: string,
  hermesPath: string,
  body: unknown
): Promise<HermesCallResult> {
  const base = hermesUrl.replace(/\/$/, '')
  const path = hermesPath.startsWith('/') ? hermesPath : `/${hermesPath}`

  try {
    const res = await fetch(`${base}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(120_000),
    })

    const text = await res.text()
    return { status: res.status, body: text, ok: res.ok }
  } catch (err) {
    const detail = err instanceof Error ? err.message : 'Unknown error'
    return {
      status: 502,
      body: JSON.stringify({ error: 'Upstream agent unavailable', detail }),
      ok: false,
    }
  }
}
