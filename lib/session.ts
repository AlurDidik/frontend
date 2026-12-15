export type Session = {
  sessionToken: string
  userId: number
  username: string
  fullName: string
  roleCodes: string[]
}

const KEYS = {
  sessionToken: 'session_token',
  userId: 'user_id',
  userName: 'user_name',
  username: 'username',
  roleCodes: 'role_codes',
  legacyAccessToken: 'access_token',
} as const

export function saveSession(data: {
  session_token: string
  user_id: number
  username: string
  full_name: string
  role_codes: string[]
}) {
  if (typeof window === 'undefined') return
  localStorage.setItem(KEYS.sessionToken, data.session_token)
  localStorage.setItem(KEYS.legacyAccessToken, data.session_token)
  localStorage.setItem(KEYS.userId, String(data.user_id))
  localStorage.setItem(KEYS.username, data.username)
  localStorage.setItem(KEYS.userName, data.full_name || data.username)
  localStorage.setItem(KEYS.roleCodes, JSON.stringify(data.role_codes ?? []))
}

export function getSession(): Session | null {
  if (typeof window === 'undefined') return null
  const token = localStorage.getItem(KEYS.sessionToken) || localStorage.getItem(KEYS.legacyAccessToken)
  const userIdRaw = localStorage.getItem(KEYS.userId)
  if (!token || !userIdRaw) return null
  const userId = Number(userIdRaw)
  if (!Number.isFinite(userId)) return null

  let roleCodes: string[] = []
  try {
    const raw = localStorage.getItem(KEYS.roleCodes)
    roleCodes = raw ? (JSON.parse(raw) as string[]) : []
  } catch {
    roleCodes = []
  }

  return {
    sessionToken: token,
    userId,
    username: localStorage.getItem(KEYS.username) || '',
    fullName: localStorage.getItem(KEYS.userName) || localStorage.getItem(KEYS.username) || 'Pengguna',
    roleCodes: Array.isArray(roleCodes) ? roleCodes : [],
  }
}

export function clearSession() {
  if (typeof window === 'undefined') return
  for (const key of Object.values(KEYS)) localStorage.removeItem(key)
}
