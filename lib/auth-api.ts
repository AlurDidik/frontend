export type ApiError = {
  code: string
  message: string
  details?: { field: string; issue: string }[] | null
  trace_id?: string | null
  timestamp?: string | null
  retry_after_seconds?: number | null
}

import { t } from '@/lib/locales'

export class AuthApiError extends Error {
  status: number
  code: string
  details?: { field: string; issue: string }[] | null
  retryAfterSeconds?: number | null

  constructor(status: number, error: ApiError) {
    super(error.message || t.auth.api.fallbackError)
    this.name = 'AuthApiError'
    this.status = status
    this.code = error.code
    this.details = error.details
    this.retryAfterSeconds = error.retry_after_seconds
  }
}

const BASE = process.env.NEXT_PUBLIC_BASE_URL ?? ''

async function request<T>(path: string, init: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init.headers || {}),
    },
  })

  const text = await res.text()
  let data: unknown = null
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    data = null
  }

  if (!res.ok) {
    const err = (data as { error?: ApiError } | null)?.error
    throw new AuthApiError(
      res.status,
      err ?? { code: 'unknown_error', message: text || `${t.auth.api.fallbackError} (${res.status})` },
    )
  }

  return data as T
}

export type LoginRequest = { identifier: string; password: string; ip_address: string }
export type LoginResponse = {
  user_id: number
  username: string
  full_name: string
  role_codes: string[]
  session_token: string
  email?: string | null
}

export type RegisterRequest = {
  username: string
  password: string
  full_name: string
  email?: string | null
  phone?: string | null
  role_code?: string | null
}
export type RegisterResponse = {
  user_id: number
  username: string
  is_verified: boolean
  verification_token: string
  role_code: string
}

export type MessageResponse = { message: string }

export type PasswordResetTokenResponse = {
  reset_token: string
  channel: string
  expires_at: string
}

export type UserPermissionsResponse = { user_id: number; permissions: string[] }

export const authApi = {
  login: (body: LoginRequest) =>
    request<LoginResponse>('/api/v1/auth/login', { method: 'POST', body: JSON.stringify(body) }),

  register: (body: RegisterRequest) =>
    request<RegisterResponse>('/api/v1/auth/register', { method: 'POST', body: JSON.stringify(body) }),

  verify: (body: { token: string; ip_address?: string | null }) =>
    request<MessageResponse>('/api/v1/auth/verify', { method: 'POST', body: JSON.stringify(body) }),

  requestPasswordReset: (body: { identifier: string; channel: string; ip_address: string }) =>
    request<PasswordResetTokenResponse>('/api/v1/auth/password-reset/request', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  confirmPasswordReset: (body: { token: string; new_password: string; ip_address: string }) =>
    request<MessageResponse>('/api/v1/auth/password-reset/confirm', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  changePassword: (body: { user_id: number; current_password: string; new_password: string }) =>
    request<MessageResponse>('/api/v1/auth/change-password', { method: 'POST', body: JSON.stringify(body) }),

  refresh: (body: { refresh_token: string; ip_address: string }) =>
    request<LoginResponse>('/api/v1/auth/refresh', { method: 'POST', body: JSON.stringify(body) }),

  logout: (body: { user_id: number }) =>
    request<MessageResponse>('/api/v1/auth/logout', { method: 'POST', body: JSON.stringify(body) }),

  permissions: (userId: number) =>
    request<UserPermissionsResponse>(`/api/v1/auth/users/${userId}/permissions`, { method: 'GET' }),
}

export function getErrorMessage(err: unknown): string {
  if (err instanceof AuthApiError) {
    if (err.details && err.details.length > 0) {
      return err.details.map((d) => d.issue).join(' ')
    }
    return err.message
  }
  if (err instanceof Error) return err.message
  return t.auth.api.unknownError
}

export function getFieldErrors(err: unknown): Record<string, string> {
  if (!(err instanceof AuthApiError) || !err.details) return {}
  const out: Record<string, string> = {}
  for (const d of err.details) {
    if (!out[d.field]) out[d.field] = d.issue
  }
  return out
}
