import { apiRequest } from './client.ts'

import type {
  LoginRequest,
  RegisterRequest,
  TokenResponse,
  User,
} from '../types/auth'

export function register(
  data: RegisterRequest,
  signal?: AbortSignal,
): Promise<User> {
  return apiRequest<User>('/auth/register', {
    signal,
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export function login(
  data: LoginRequest,
  signal?: AbortSignal,
): Promise<TokenResponse> {
  return apiRequest<TokenResponse>('/auth/login', {
    signal,
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export function getCurrentUser(
  token: string,
  signal?: AbortSignal,
): Promise<User> {
  return apiRequest<User>('/auth/me', { method: 'GET', signal }, token)
}
