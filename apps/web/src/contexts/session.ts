import { getCurrentUser, login } from '../api/auth.ts'
import { onUnauthorized } from '../api/client.ts'
import type { LoginRequest, User } from '../types/auth'

export interface Session {
  user: User
  token: string
}

export function expirationTime(token: string): number {
  const parts = token.split('.')
  if (parts.length !== 3) throw new Error('Invalid JWT format')
  // Only for UI scheduling. The API authenticates the token at /auth/me.
  const { exp } = JSON.parse(
    atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')),
  )
  if (!Number.isSafeInteger(exp) || !Number.isSafeInteger(exp * 1000)) {
    throw new Error('Invalid expiration')
  }
  return exp * 1000
}

export function createSessionManager(
  update: (session: Session | null, expired: boolean) => void,
) {
  let pending: AbortController | undefined
  let stopWatching: (() => void) | undefined

  function clear() {
    pending?.abort()
    pending = undefined
    stopWatching?.()
    stopWatching = undefined
  }

  function watch(token: string, expiresAt: number) {
    let timer: ReturnType<typeof setTimeout>
    const expire = () => {
      if (stopWatching !== stop) return
      stop()
      stopWatching = undefined
      update(null, true)
    }
    const check = () => {
      if (stopWatching !== stop) return
      clearTimeout(timer)
      const delay = expiresAt - Date.now()
      if (delay <= 0) expire()
      else timer = setTimeout(check, Math.min(delay, 2_147_483_647))
    }
    const unsubscribe = onUnauthorized((rejected) => {
      if (rejected === token) expire()
    })
    function stop() {
      clearTimeout(timer)
      unsubscribe()
      document.removeEventListener('visibilitychange', check)
      window.removeEventListener('pageshow', check)
    }
    stopWatching = stop
    document.addEventListener('visibilitychange', check)
    window.addEventListener('pageshow', check)
    check()
  }

  return {
    async login(credentials: LoginRequest, signal: AbortSignal) {
      pending?.abort()
      const request = new AbortController()
      pending = request
      const combined = AbortSignal.any([request.signal, signal])
      try {
        const { access_token: token } = await login(credentials, combined)
        combined.throwIfAborted()
        const user = await getCurrentUser(token, combined)
        combined.throwIfAborted()
        const expiresAt = expirationTime(token)
        if (expiresAt <= Date.now()) throw new Error('Expired JWT')
        stopWatching?.()
        update({ token, user }, false)
        watch(token, expiresAt)
      } finally {
        if (pending === request) pending = undefined
      }
    },
    logout() {
      clear()
      update(null, false)
    },
    dispose: clear,
  }
}
