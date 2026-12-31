
import { useState } from 'react'

import type { ReactNode } from 'react'

import { AuthContext } from './AuthContext'
import { login as loginRequest, getCurrentUser } from '../api/auth'

import type { LoginRequest, User } from '../types/auth'

interface AuthProviderProps {
  children: ReactNode
}

interface AuthSession {
  user: User
  token: string
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [session, setSession] = useState<AuthSession | null>(null)

  async function login(credentials: LoginRequest): Promise<void> {
    const response = await loginRequest(credentials)
    const user = await getCurrentUser(response.access_token)

    setSession({
      user,
      token: response.access_token,
    })
  }

  function logout(): void {
    setSession(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user: session?.user ?? null,
        token: session?.token ?? null,
        isAuthenticated: session !== null,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
