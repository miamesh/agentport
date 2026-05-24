export async function gatewayFetch(path: string, init?: RequestInit): Promise<Response> {
  const url = process.env.GATEWAY_URL ?? 'http://localhost:4000'
  const secret = process.env.ADMIN_SECRET ?? 'dev-secret'
  const hasBody = !!init?.body
  return fetch(`${url}${path}`, {
    ...init,
    headers: {
      ...(hasBody ? { 'Content-Type': 'application/json' } : {}),
      'x-admin-secret': secret,
      ...(init?.headers ?? {}),
    },
  })
}

export async function gatewayPublicFetch(path: string): Promise<Response> {
  const url = process.env.GATEWAY_URL ?? 'http://localhost:4000'
  return fetch(`${url}${path}`)
}
