import { createContext } from 'react'

import type { LoginRequest, User } from '../types/auth'

export interface AuthContextValue {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  expired: boolean
  login: (credentials: LoginRequest, signal: AbortSignal) => Promise<void>
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
