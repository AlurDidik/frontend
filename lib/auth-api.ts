import { t } from '@/lib/locales'
import {
  clearSession,
  clearSessionCookie,
  getSession,
  saveSession,
  syncSessionCookie,
} from '@/lib/session'
import type { ApiError, MessageResponse, PaginatedResponse } from '@/types/api'
import type {
  AdminUserItem,
  AssignRoleMenusRequest,
  AssignRoleRequest,
  AuditLogItem,
  LoginRequest,
  LoginResponse,
  LogoutRequest,
  MenuItem,
  MeResponse,
  PasswordResetConfirmBody,
  PasswordResetRequestBody,
  PasswordResetTokenResponse,
  PermissionItem,
  RefreshSessionRequest,
  RegisterRequest,
  RegisterResponse,
  ResendVerificationRequest,
  ResendVerificationResponse,
  RoleItem,
  UpdateMenuRequest,
  UpdateUserStatusRequest,
  UpsertMenuRequest,
  UserMenusResponse,
  UserPermissionsResponse,
  UserSessionItem,
  VerifyAccountRequest,
} from '@/types/auth'

export type {
  AdminUserItem,
  ApiError,
  AssignRoleMenusRequest,
  AssignRoleRequest,
  AuditLogItem,
  LoginRequest,
  LoginResponse,
  MenuItem,
  MeResponse,
  MessageResponse,
  PasswordResetTokenResponse,
  PermissionItem,
  RegisterRequest,
  RegisterResponse,
  ResendVerificationRequest,
  ResendVerificationResponse,
  RoleItem,
  UpdateMenuRequest,
  UpdateUserStatusRequest,
  UpsertMenuRequest,
  UserMenusResponse,
  UserPermissionsResponse,
  UserSessionItem,
}

function toArray<T>(value: unknown, key?: string): T[] {
  if (Array.isArray(value)) return value as T[]
  if (value && typeof value === 'object') {
    const obj = value as Record<string, unknown>
    if (key && Array.isArray(obj[key])) return obj[key] as T[]
    if (Array.isArray(obj.data)) return obj.data as T[]
    if (Array.isArray(obj.items)) return obj.items as T[]
  }
  return []
}

function toPaginated<T>(
  value: unknown,
  key?: string,
  fallbackPage = 1,
  fallbackPageSize = 20
): PaginatedResponse<T> {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    const obj = value as Record<string, unknown>
    if (Array.isArray(obj.items)) {
      const items = obj.items as T[]
      const page = typeof obj.page === 'number' && obj.page > 0 ? obj.page : fallbackPage
      const pageSize =
        typeof obj.pageSize === 'number' && obj.pageSize > 0 ? obj.pageSize : fallbackPageSize
      const totalItems = typeof obj.totalItems === 'number' ? obj.totalItems : items.length
      const totalPages =
        typeof obj.totalPages === 'number' && obj.totalPages >= 0
          ? obj.totalPages
          : Math.max(1, Math.ceil(totalItems / pageSize))
      return { items, page, pageSize, totalItems, totalPages }
    }
  }
  const items = toArray<T>(value, key)
  return {
    items,
    page: fallbackPage,
    pageSize: fallbackPageSize,
    totalItems: items.length,
    totalPages: items.length > 0 ? Math.max(1, Math.ceil(items.length / fallbackPageSize)) : 0,
  }
}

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
            user_agent: typeof navigator !== 'undefined' ? navigator.userAgent : undefined,
          } satisfies RefreshSessionRequest),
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

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 15000)
  let res: Response
  try {
    res = await fetch(`${BASE}${path}`, {
      ...init,
      signal: init.signal ?? controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders,
        ...(init.headers || {}),
      },
    })
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new AuthApiError(0, { code: 'timeout', message: 'Permintaan ke server melebihi batas waktu. Coba lagi.' })
    }
    throw new AuthApiError(0, {
      code: 'network_error',
      message: err instanceof Error ? err.message : 'Tidak dapat terhubung ke server.',
    })
  } finally {
    clearTimeout(timeout)
  }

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

export const authApi = {
  login: (body: LoginRequest) =>
    request<LoginResponse>('/api/v1/auth/login', { method: 'POST', body: JSON.stringify(body) }),

  register: (body: RegisterRequest) =>
    request<RegisterResponse>('/api/v1/auth/register', { method: 'POST', body: JSON.stringify(body) }),

  verify: (body: VerifyAccountRequest) =>
    request<MessageResponse>('/api/v1/auth/verify', { method: 'POST', body: JSON.stringify(body) }),

  requestPasswordReset: (body: PasswordResetRequestBody) =>
    request<PasswordResetTokenResponse>('/api/v1/auth/password-reset/request', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  confirmPasswordReset: (body: PasswordResetConfirmBody) =>
    request<MessageResponse>('/api/v1/auth/password-reset/confirm', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  changePassword: (body: { user_id?: number | null; current_password: string; new_password: string }) =>
    request<MessageResponse>('/api/v1/auth/change-password', { method: 'POST', body: JSON.stringify(body) }),

  refresh: (body: RefreshSessionRequest) =>
    request<LoginResponse>('/api/v1/auth/refresh', { method: 'POST', body: JSON.stringify(body) }),

  logout: (body?: LogoutRequest) =>
    request<MessageResponse>('/api/v1/auth/logout', { method: 'POST', body: JSON.stringify(body ?? {}) }),

  permissions: (userId: number) =>
    request<UserPermissionsResponse>(`/api/v1/auth/users/${userId}/permissions`, { method: 'GET' }),

  assignRole: (body: AssignRoleRequest) =>
    request<MessageResponse>('/api/v1/auth/roles/assign', { method: 'POST', body: JSON.stringify(body) }),

  me: () => request<MeResponse>('/api/v1/auth/me', { method: 'GET' }),

  resendVerification: (body: ResendVerificationRequest) =>
    request<ResendVerificationResponse>('/api/v1/auth/verify/resend', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  sessions: async (params?: { page?: number; per_page?: number }) => {
    const qs = new URLSearchParams()
    if (params?.page !== undefined) qs.set('page', String(params.page))
    if (params?.per_page !== undefined) qs.set('per_page', String(params.per_page))
    const query = qs.toString()
    const res = await request<unknown>(`/api/v1/auth/sessions${query ? `?${query}` : ''}`, {
      method: 'GET',
    })
    return toPaginated<UserSessionItem>(res, 'sessions', params?.page ?? 1, params?.per_page ?? 20)
  },

  revokeSession: (sessionId: string) =>
    request<MessageResponse>(`/api/v1/auth/sessions/${encodeURIComponent(sessionId)}`, {
      method: 'DELETE',
    }),

  // Current user's accessible menus (tree)
  menus: () => request<UserMenusResponse>('/api/v1/auth/menus', { method: 'GET' }),

  // Admin menu management
  listMenus: async (params?: { tree?: boolean }) => {
    const qs = new URLSearchParams()
    if (params?.tree !== undefined) qs.set('tree', String(params.tree))
    const query = qs.toString()
    const res = await request<unknown>(`/api/v1/auth/menus/all${query ? `?${query}` : ''}`, { method: 'GET' })
    return toArray<MenuItem>(res, 'menus')
  },

  menuTree: async () => {
    const res = await request<unknown>('/api/v1/auth/menus/tree', { method: 'GET' })
    return toArray<MenuItem>(res, 'menus')
  },

  getMenu: (id: number) => request<MenuItem>(`/api/v1/auth/menus/${id}`, { method: 'GET' }),

  upsertMenu: (body: UpsertMenuRequest) =>
    request<MenuItem>('/api/v1/auth/menus', { method: 'POST', body: JSON.stringify(body) }),

  updateMenu: (id: number, body: UpdateMenuRequest) =>
    request<MenuItem>(`/api/v1/auth/menus/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),

  deleteMenu: (id: number) =>
    request<MessageResponse>(`/api/v1/auth/menus/${id}`, { method: 'DELETE' }),

  assignRoleMenus: (body: AssignRoleMenusRequest) =>
    request<MessageResponse>('/api/v1/auth/roles/menus', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  users: async (params?: { search?: string; is_active?: boolean; page?: number; per_page?: number }) => {
    const qs = new URLSearchParams()
    if (params?.search) qs.set('search', params.search)
    if (params?.is_active !== undefined) qs.set('is_active', String(params.is_active))
    if (params?.page !== undefined) qs.set('page', String(params.page))
    if (params?.per_page !== undefined) qs.set('per_page', String(params.per_page))
    const query = qs.toString()
    const res = await request<unknown>(`/api/v1/auth/users${query ? `?${query}` : ''}`, {
      method: 'GET',
    })
    return toPaginated<AdminUserItem>(res, 'users', params?.page ?? 1, params?.per_page ?? 20)
  },

  updateUserStatus: (userId: number, body: UpdateUserStatusRequest) =>
    request<AdminUserItem>(`/api/v1/auth/users/${userId}/status`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),

  deleteUser: (userId: number) =>
    request<MessageResponse>(`/api/v1/auth/users/${userId}`, { method: 'DELETE' }),

  roles: async () => {
    const res = await request<unknown>('/api/v1/auth/roles', { method: 'GET' })
    return toArray<RoleItem>(res, 'roles')
  },

  permissionsCatalog: async () => {
    const res = await request<unknown>('/api/v1/auth/permissions', { method: 'GET' })
    return toArray<PermissionItem>(res, 'permissions')
  },

  assignRolePermissions: (roleId: number, permissionCodes: string[]) =>
    request<MessageResponse>(`/api/v1/auth/roles/${roleId}/permissions`, {
      method: 'POST',
      body: JSON.stringify({ permission_codes: permissionCodes }),
    }),

  auditLogs: async (params?: {
    user_id?: number
    event_type?: string
    page?: number
    per_page?: number
    limit?: number
  }) => {
    const qs = new URLSearchParams()
    if (params?.user_id !== undefined) qs.set('user_id', String(params.user_id))
    if (params?.event_type) qs.set('event_type', params.event_type)
    if (params?.page !== undefined) qs.set('page', String(params.page))
    if (params?.per_page !== undefined) qs.set('per_page', String(params.per_page))
    if (params?.limit !== undefined) qs.set('limit', String(params.limit))
    const query = qs.toString()
    const res = await request<unknown>(`/api/v1/auth/audit-logs${query ? `?${query}` : ''}`, {
      method: 'GET',
    })
    return toPaginated<AuditLogItem>(
      res,
      'logs',
      params?.page ?? 1,
      params?.per_page ?? params?.limit ?? 20
    )
  },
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
