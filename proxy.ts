import { NextResponse, type NextRequest } from 'next/server'
import { SESSION_COOKIE_NAME } from '@/lib/session'

const PROTECTED_PREFIXES = ['/dashboard', '/akun', '/admin']
const GUEST_ONLY_PATHS = ['/login', '/daftar']

function parseSessionCookie(raw: string | undefined): { user_id: number } | null {
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw) as { user_id?: unknown }
    if (typeof parsed?.user_id === 'number' && Number.isFinite(parsed.user_id)) {
      return { user_id: parsed.user_id }
    }
    return null
  } catch {
    return null
  }
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const session = parseSessionCookie(request.cookies.get(SESSION_COOKIE_NAME)?.value)

  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  )

  if (isProtected && !session) {
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('next', pathname)
    return NextResponse.redirect(loginUrl)
  }

  const isGuestOnly = GUEST_ONLY_PATHS.some((p) => pathname === p)
  if (isGuestOnly && session) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/dashboard/:path*', '/akun/:path*', '/admin/:path*', '/login', '/daftar'],
}
