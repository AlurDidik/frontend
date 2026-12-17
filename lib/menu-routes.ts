export const PUBLIC_PATHS = ['/', '/login', '/daftar', '/lupa-password', '/verifikasi'] as const

export function normalizeAppPath(path: string) {
  if (!path) return '/'
  const withSlash = path.startsWith('/') ? path : `/${path}`
  if (withSlash.length > 1 && withSlash.endsWith('/')) return withSlash.slice(0, -1)
  return withSlash
}
