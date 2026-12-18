export const SESSION_COOKIE_NAME = "alurdidik_session"

export interface SessionPayload {
  access_token: string
  refresh_token: string
  token_type: string
  expires_in: number
  refresh_expires_in?: number
  remember_me?: boolean
}

export interface DecodedJwt {
  userId: number
  username: string
  fullName: string
  roleCodes: string[]
  permissions?: string[]
}

function asString(value: unknown): string {
  return typeof value === "string" ? value : ""
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return value.filter((v): v is string => typeof v === "string")
}

export function decodeJwtClaims(token: string): DecodedJwt | null {
  try {
    const parts = token.split(".")
    if (parts.length < 2) return null
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/")
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=")
    const json =
      typeof globalThis !== "undefined" && typeof (globalThis as any).atob === "function"
        ? (globalThis as any).atob(padded)
        : Buffer.from(padded, "base64").toString("utf8")
    const claims = JSON.parse(json) as Record<string, unknown>

    const rawId = claims.sub ?? claims.user_id ?? claims.uid ?? claims.id
    const userId = typeof rawId === "number" ? rawId : Number(rawId)
    const username = asString(claims.username) || asString(claims.preferred_username) || asString(claims.name)
    const fullName = asString(claims.full_name).trim() || username || "Pengguna"
    const roleCodes = asStringArray(claims.roles).length
      ? asStringArray(claims.roles)
      : asStringArray(claims.role_codes)
    const permissions = asStringArray(claims.permissions).length
      ? asStringArray(claims.permissions)
      : asStringArray(claims.perms)

    // If we can't determine a user id, still return a minimal identity when token looks like a JWT.
    if (!Number.isFinite(userId)) {
      return { userId: 0, username, fullName, roleCodes, permissions }
    }

    return { userId, username, fullName, roleCodes, permissions }
  } catch {
    return null
  }
}

export function decodeJwtRoles(token: string): string[] {
  return decodeJwtClaims(token)?.roleCodes ?? []
}
