const API_URL = (
  import.meta.env?.VITE_API_URL ?? 'http://localhost:8000/api/v1'
).replace(/\/+$/, '')

export class ApiError extends Error {
  readonly status: number

  constructor(status: number) {
    super(`HTTP ${status}`)
    this.name = 'ApiError'
    this.status = status
  }
}

type UnauthorizedHandler = (token: string) => void
const handlers = new Set<UnauthorizedHandler>()

export function onUnauthorized(handler: UnauthorizedHandler) {
  handlers.add(handler)
  return () => {
    handlers.delete(handler)
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  token?: string,
): Promise<T> {
  const headers = new Headers(options.headers)
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }
  if (token) headers.set('Authorization', `Bearer ${token}`)

  // A late response must not invalidate a subsequent login, even with an identical JWT.
  const listeners = token ? [...handlers] : []
  const response = await fetch(`${API_URL}${path}`, { ...options, headers })
  if (!response.ok) {
    if (response.status === 401 && token) {
      for (const listener of listeners) {
        if (handlers.has(listener)) listener(token)
      }
    }
    throw new ApiError(response.status)
  }
  return response.json()
}
