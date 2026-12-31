import { useEffect, useState, type ReactNode } from 'react'
import { AuthContext } from './AuthContext'
import { createSessionManager, type Session } from './session'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [expired, setExpired] = useState(false)
  const [manager] = useState(() =>
    createSessionManager((next, timedOut) => {
      setSession(next)
      setExpired(timedOut)
    }),
  )

  useEffect(() => manager.dispose, [manager])

  return (
    <AuthContext.Provider
      value={{
        user: session?.user ?? null,
        token: session?.token ?? null,
        isAuthenticated: session !== null,
        expired,
        login: manager.login,
        logout: manager.logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
