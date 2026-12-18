'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { authApi, getErrorMessage, getFieldErrors } from '@/lib/auth-api'
import { invalidateMenusCache, setMenusCache } from '@/hooks/use-menus'
import { t } from '@/lib/locales'
import { saveSession, syncSessionCookie } from '@/lib/session'
import { toast, toastApiError } from '@/lib/toast'

export function useLoginForm() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})
  const [error, setError] = useState<string | null>(null)

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)

    const formData = new FormData(e.currentTarget)
    const identifier = ((formData.get('identifier') as string) || '').trim()
    const password = (formData.get('password') as string) || ''
    const rememberMe = formData.get('rememberMe') === 'on'

    const nextErrors: Record<string, string> = {}
    if (!identifier) nextErrors.identifier = t.auth.validation.identifierRequired
    if (!password) nextErrors.password = t.auth.validation.passwordRequired
    setFormErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setIsLoading(true)
    try {
      const result = await authApi.login({
        identifier,
        password,
        remember_me: rememberMe,
        user_agent: typeof navigator !== 'undefined' ? navigator.userAgent : undefined,
      })

      const sessionPayload = {
        access_token: result.access_token,
        refresh_token: result.refresh_token,
        token_type: result.token_type,
        expires_in: result.expires_in,
        refresh_expires_in: result.refresh_expires_in,
        remember_me: result.remember_me,
      }
      saveSession(sessionPayload)
      try {
        await syncSessionCookie(sessionPayload)
      } catch (cookieErr) {
        // Session is already saved client-side; don't block login on cookie sync.
        console.error('Session cookie sync failed', cookieErr)
      }

      // Fetch the user's menu exactly once here and persist it to the session-scoped
      // localStorage cache. Sidebar/dashboard/catch-all pages then read the cache
      // instead of hitting /auth/menus again after the hard navigation below.
      try {
        const menusRes = await authApi.menus()
        setMenusCache(menusRes.menus ?? [])
      } catch (menuErr) {
        // Don't block login: drop any stale cache so the next page can retry once.
        invalidateMenusCache()
        console.error('Failed to prefetch menus after login', menuErr)
      }

      toast({ variant: 'success', title: 'Berhasil masuk' })
      // Use hard navigation so the middleware/proxy sees the freshly-set session cookie immediately.
      const next = typeof window !== 'undefined'
        ? new URLSearchParams(window.location.search).get('next')
        : null
      const destination = next && next.startsWith('/') && !next.startsWith('//') ? next : '/dashboard'
      window.location.assign(destination)
    } catch (err) {
      const fieldErrors = getFieldErrors(err)
      const message = getErrorMessage(err)
      if (Object.keys(fieldErrors).length > 0) setFormErrors(fieldErrors)
      setError(message)
      toastApiError(err, 'Login gagal')
    } finally {
      setIsLoading(false)
    }
  }

  return { isLoading, formErrors, error, onSubmit }
}
