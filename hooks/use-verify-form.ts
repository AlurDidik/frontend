'use client'

import { useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { authApi, getErrorMessage } from '@/lib/auth-api'
import { t } from '@/lib/locales'

export function useVerifyForm() {
  const searchParams = useSearchParams()
  const initialToken = searchParams.get('token') ?? ''

  const [token, setToken] = useState(initialToken)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)

    const trimmed = token.trim()
    if (!trimmed) {
      setError(t.auth.validation.tokenRequired)
      return
    }

    setIsLoading(true)
    try {
      const res = await authApi.verify({
        token: trimmed,
        user_agent: typeof navigator !== 'undefined' ? navigator.userAgent : undefined,
      })
      setSuccess(res.message || t.auth.verify.successMessage)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setIsLoading(false)
    }
  }

  return { token, setToken, isLoading, error, success, onSubmit }
}
