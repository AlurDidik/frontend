'use client'

import { useState } from 'react'
import { authApi, getErrorMessage, getFieldErrors, type RegisterResponse } from '@/lib/auth-api'
import { t } from '@/lib/locales'

export function useRegisterForm() {
  const [isLoading, setIsLoading] = useState(false)
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<RegisterResponse | null>(null)

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)

    const formData = new FormData(e.currentTarget)
    const username = ((formData.get('username') as string) || '').trim()
    const email = ((formData.get('email') as string) || '').trim()
    const phone = ((formData.get('phone') as string) || '').trim()
    const password = (formData.get('password') as string) || ''
    const fullName = ((formData.get('fullName') as string) || '').trim()
    const roleCode = (formData.get('roleCode') as string) || ''

    const nextErrors: Record<string, string> = {}
    if (!username) nextErrors.username = t.auth.validation.usernameRequired
    if (!fullName) nextErrors.full_name = t.auth.validation.fullNameRequired
    if (!password) nextErrors.password = t.auth.validation.passwordRequired
    else if (password.length < 8) nextErrors.password = t.auth.validation.passwordMin
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) nextErrors.email = t.auth.validation.emailInvalid
    setFormErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setIsLoading(true)
    try {
      const res = await authApi.register({
        username,
        password,
        full_name: fullName,
        email: email || null,
        phone: phone || null,
        role_code: roleCode || null,
      })
      setResult(res)
    } catch (err) {
      const fieldErrors = getFieldErrors(err)
      if (Object.keys(fieldErrors).length > 0) setFormErrors(fieldErrors)
      setError(getErrorMessage(err))
    } finally {
      setIsLoading(false)
    }
  }

  return { isLoading, formErrors, error, result, onSubmit }
}
