'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { authApi, getErrorMessage, getFieldErrors } from '@/lib/auth-api'
import { t } from '@/lib/locales'
import { saveSession } from '@/lib/session'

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
        ip_address: '0.0.0.0',
      })

      saveSession({
        session_token: result.session_token,
        user_id: result.user_id,
        username: result.username,
        full_name: result.full_name,
        role_codes: result.role_codes ?? [],
      })

      router.push('/dashboard')
    } catch (err) {
      const fieldErrors = getFieldErrors(err)
      if (Object.keys(fieldErrors).length > 0) setFormErrors(fieldErrors)
      setError(getErrorMessage(err))
    } finally {
      setIsLoading(false)
    }
  }

  return { isLoading, formErrors, error, onSubmit }
}
