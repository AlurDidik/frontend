'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { authApi, getErrorMessage, getFieldErrors } from '@/lib/auth-api'
import { t } from '@/lib/locales'
import { saveSession, syncSessionCookie } from '@/lib/session'
import { toastApiError } from '@/lib/toast'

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
        user_agent: typeof navigator !== 'undefined' ? navigator.userAgent : undefined,
      })

      const sessionPayload = {
        access_token: result.access_token,
        refresh_token: result.refresh_token,
        token_type: result.token_type,
        expires_in: result.expires_in,
      }
      saveSession(sessionPayload)
      await syncSessionCookie(sessionPayload)

      router.push('/dashboard')
    } catch (err) {
      const fieldErrors = getFieldErrors(err)
      if (Object.keys(fieldErrors).length > 0) setFormErrors(fieldErrors)
      setError(getErrorMessage(err))
      toastApiError(err, 'Login gagal')
    } finally {
      setIsLoading(false)
    }
  }

  return { isLoading, formErrors, error, onSubmit }
}
