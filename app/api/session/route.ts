import { NextResponse } from 'next/server'
import { decodeJwtClaims, SESSION_COOKIE_NAME, type SessionPayload } from '@/lib/session-shared'

export async function POST(request: Request) {
  let body: SessionPayload
  try {
    body = (await request.json()) as SessionPayload
  } catch {
    return NextResponse.json({ error: 'Invalid session payload' }, { status: 400 })
  }

  if (!body?.access_token) {
    return NextResponse.json({ error: 'Missing access_token' }, { status: 400 })
  }

  const decoded = decodeJwtClaims(body.access_token)
  const cookieValue = JSON.stringify(
    decoded
      ? {
          user_id: decoded.userId,
          username: decoded.username,
          role_codes: decoded.roleCodes,
        }
      : {
          token_present: true,
        },
  )

  const defaultMaxAge = body.remember_me ? 60 * 60 * 24 * 30 : 60 * 60 * 24 * 7
  const maxAge =
    typeof body.refresh_expires_in === 'number' && Number.isFinite(body.refresh_expires_in) && body.refresh_expires_in > 0
      ? Math.floor(body.refresh_expires_in)
      : defaultMaxAge

  const res = NextResponse.json({ ok: true })
  res.cookies.set(SESSION_COOKIE_NAME, cookieValue, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    secure: process.env.NODE_ENV === 'production',
    maxAge,
  })
  return res
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true })
  res.cookies.set(SESSION_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  })
  return res
}
