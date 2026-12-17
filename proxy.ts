import { NextResponse, type NextRequest } from 'next/server'
import { SESSION_COOKIE_NAME } from '@/lib/session-shared'

const PUBLIC_PATHS = new Set(['/', '/login', '/daftar', '/lupa-password', '/verifikasi'])
const GUEST_ONLY_PATHS = new Set(['/login', '/daftar'])

function isPublicPath(pathname: string) {
  if (PUBLIC_PATHS.has(pathname)) return true
  // Allow static/public files and Next internals if they reach proxy.
  if (pathname.startsWith('/_next')) return true
  if (pathname.startsWith('/api/')) return true
  if (pathname === '/favicon.ico') return true
  if (/\.[a-zA-Z0-9]+$/.test(pathname)) return true
  return false
}

function parseSessionCookie(raw: string | undefined): { user_id: number } | null {
  if (!raw) return null
  const candidates = [raw]
  try {
    const dec = decodeURIComponent(raw)
    if (dec !== raw) candidates.push(dec)
  } catch {
    // ignore
  }

  for (const candidate of candidates) {
    try {
      const parsed = JSON.parse(candidate) as { user_id?: unknown; token_present?: unknown }
      if (typeof parsed?.user_id === 'number' && Number.isFinite(parsed.user_id)) {
        return { user_id: parsed.user_id }
      }
      // Backward/loose fallback: presence marker.
      if (parsed?.token_present === true) {
        return { user_id: 0 }
      }
    } catch {
      // try next candidate
    }
  }
  return null
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const session = parseSessionCookie(request.cookies.get(SESSION_COOKIE_NAME)?.value)
  const hasClientSessionHint = request.cookies.get('alurdidik_has_session')?.value === '1'

  const isGuestOnly = GUEST_ONLY_PATHS.has(pathname)
  if (isGuestOnly && session) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  if (isPublicPath(pathname)) {
    return NextResponse.next()
  }

  // All non-public app routes require a session.
  if (!session) {
    // If a local client session exists (storage-based), allow one pass so the client can
    // resync the server cookie. This prevents redirect loops when cookie sync fails.
    if (hasClientSessionHint) {
      const res = NextResponse.next()
      // Clear the hint to avoid permanently bypassing protection.
      res.cookies.set('alurdidik_has_session', '', { path: '/', maxAge: 0, sameSite: 'lax' })
      return res
    }
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('next', `${pathname}${request.nextUrl.search}`)
    return NextResponse.redirect(loginUrl)
  }

  return NextResponse.next()
}

export const config = {
  // Run on app routes/pages, skip Next internals, API routes, and static files.
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)'],
}
