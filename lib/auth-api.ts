export type ApiError = {
  code: string
  message: string
  details?: { field: string; issue: string }[] | null
  trace_id?: string | null
  timestamp?: string | null
  retry_after_seconds?: number | null
}

import { t } from '@/lib/locales'
import {
  clearSession,
  clearSessionCookie,
  getSession,
  saveSession,
  syncSessionCookie,
} from '@/lib/session'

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

let refreshPromise: Promise<LoginResponse | null> | null = null

async function tryRefreshSession(): Promise<LoginResponse | null> {
  if (typeof window === 'undefined') return null
  const session = getSession()
  if (!session?.refreshToken) return null

  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const res = await fetch(`${BASE}/api/v1/auth/refresh`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            refresh_token: session.refreshToken,
            ip_address: '0.0.0.0',
          }),
        })
        if (!res.ok) return null
        const refreshed = (await res.json()) as LoginResponse
        const payload = {
          access_token: refreshed.access_token,
          refresh_token: refreshed.refresh_token,
          token_type: refreshed.token_type,
          expires_in: refreshed.expires_in,
        }
        saveSession(payload)
        await syncSessionCookie(payload)
        return refreshed
      } catch {
        return null
      } finally {
        refreshPromise = null
      }
    })()
  }

  return refreshPromise
}

async function request<T>(
  path: string,
  init: RequestInit,
  options?: { skipAutoRefresh?: boolean },
): Promise<T> {
  const session = typeof window !== 'undefined' ? getSession() : null
  const authHeaders: Record<string, string> =
    session?.accessToken &&
    path !== '/api/v1/auth/login' &&
    path !== '/api/v1/auth/register'
      ? { Authorization: `Bearer ${session.accessToken}` }
      : {}

  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders,
      ...(init.headers || {}),
    },
  })

  if (
    res.status === 401 &&
    !options?.skipAutoRefresh &&
    path !== '/api/v1/auth/login' &&
    path !== '/api/v1/auth/refresh'
  ) {
    const refreshed = await tryRefreshSession()
    if (refreshed) {
      return request<T>(path, init, { skipAutoRefresh: true })
    }
    clearSession()
    await clearSessionCookie()
    if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
      window.location.replace('/login')
    }
  }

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
  access_token: string
  refresh_token: string
  token_type: string
  expires_in: number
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

export type AssignRoleRequest = {
  user_id: number
  role_code: string
  assigned_by?: number | null
}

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

  assignRole: (body: AssignRoleRequest) =>
    request<MessageResponse>('/api/v1/auth/roles/assign', { method: 'POST', body: JSON.stringify(body) }),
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
