'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { clearSession, clearSessionCookie, getSession, type Session } from '@/lib/session'

export function useSessionGuard() {
  const router = useRouter()
  const [session, setSession] = useState<Session | null | undefined>(undefined)

  useEffect(() => {
    // Defer to avoid synchronous setState-in-effect lint and keep SSR/client first render consistent.
    queueMicrotask(() => {
      setSession(getSession())
    })
  }, [])

  useEffect(() => {
    if (session === null) {
      // Clear any stale server-side session cookie to avoid a middleware/client redirect loop
      // (cookie exists but local session is missing).
      void clearSessionCookie().finally(() => {
        clearSession()
        router.replace('/login')
      })
    }
  }, [router, session])

  return {
    session: session ?? null,
    isChecking: session === undefined,
  }
}
