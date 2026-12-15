export const SESSION_COOKIE_NAME = 'alurdidik_session'

export type Session = {
  accessToken: string
  refreshToken: string
  sessionToken: string
  userId: number
  username: string
  fullName: string
  roleCodes: string[]
}

export type SessionPayload = {
  access_token: string
  refresh_token: string
  token_type?: string
  expires_in?: number
}

type DecodedJwt = {
  userId: number
  username: string
  fullName: string
  roleCodes: string[]
}

const KEYS = {
  accessToken: 'access_token',
  refreshToken: 'refresh_token',
  sessionToken: 'session_token',
  userId: 'user_id',
  userName: 'user_name',
  username: 'username',
} as const

export function decodeJwtClaims(token: string): DecodedJwt | null {
  try {
    const parts = token.split('.')
    if (parts.length < 2) return null
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=')
    const json =
      typeof window !== 'undefined'
        ? window.atob(padded)
        : Buffer.from(padded, 'base64').toString('utf8')
    const claims = JSON.parse(json) as {
      sub?: unknown
      username?: unknown
      full_name?: unknown
      roles?: unknown
    }
    const userId = typeof claims.sub === 'number' ? claims.sub : Number(claims.sub)
    if (!Number.isFinite(userId)) return null
    const username = typeof claims.username === 'string' ? claims.username : ''
    const fullName =
      typeof claims.full_name === 'string' && claims.full_name.trim()
        ? claims.full_name
        : username || 'Pengguna'
    const roleCodes = Array.isArray(claims.roles)
      ? claims.roles.filter((r): r is string => typeof r === 'string')
      : []

    return { userId, username, fullName, roleCodes }
  } catch {
    return null
  }
}

export function decodeJwtRoles(token: string): string[] {
  return decodeJwtClaims(token)?.roleCodes ?? []
}

export function saveSession(data: SessionPayload) {
  if (typeof window === 'undefined') return
  const decoded = decodeJwtClaims(data.access_token)
  localStorage.setItem(KEYS.accessToken, data.access_token)
  localStorage.setItem(KEYS.refreshToken, data.refresh_token)
  localStorage.setItem(KEYS.sessionToken, data.access_token)
  if (decoded) {
    localStorage.setItem(KEYS.userId, String(decoded.userId))
    localStorage.setItem(KEYS.username, decoded.username)
    localStorage.setItem(KEYS.userName, decoded.fullName)
  }
}

export async function syncSessionCookie(data: SessionPayload): Promise<void> {
  if (typeof window === 'undefined') return
  try {
    await fetch('/api/session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
  } catch {
    // Non-fatal if cookie sync fails
  }
}

export async function clearSessionCookie(): Promise<void> {
  if (typeof window === 'undefined') return
  try {
    await fetch('/api/session', { method: 'DELETE' })
  } catch {
    // Non-fatal
  }
}

export function getSession(): Session | null {
  if (typeof window === 'undefined') return null
  const accessToken =
    localStorage.getItem(KEYS.accessToken) || localStorage.getItem(KEYS.sessionToken)
  if (!accessToken) return null
  const refreshToken = localStorage.getItem(KEYS.refreshToken) || ''
  const decoded = decodeJwtClaims(accessToken)
  const fallbackUserId = Number(localStorage.getItem(KEYS.userId))
  const userId = decoded?.userId ?? fallbackUserId
  if (!Number.isFinite(userId)) return null

  return {
    accessToken,
    refreshToken,
    sessionToken: accessToken,
    userId,
    username: decoded?.username || localStorage.getItem(KEYS.username) || '',
    fullName:
      decoded?.fullName ||
      localStorage.getItem(KEYS.userName) ||
      localStorage.getItem(KEYS.username) ||
      'Pengguna',
    roleCodes: decoded?.roleCodes ?? [],
  }
}

export function clearSession() {
  if (typeof window === 'undefined') return
  for (const key of Object.values(KEYS)) localStorage.removeItem(key)
  localStorage.removeItem('role_codes')
}
