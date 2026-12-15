'use client'

import { useState } from 'react'
import { authApi, getErrorMessage, getFieldErrors } from '@/lib/auth-api'
import { t } from '@/lib/locales'

export function useChangePasswordForm(userId?: number) {
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [success, setSuccess] = useState<string | null>(null)

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!userId) return
    setError(null)
    setSuccess(null)
    setFieldErrors({})

    const form = new FormData(e.currentTarget)
    const currentPassword = (form.get('currentPassword') as string) || ''
    const newPassword = (form.get('newPassword') as string) || ''
    const confirmPassword = (form.get('confirmPassword') as string) || ''

    const next: Record<string, string> = {}
    if (!currentPassword) next.current_password = t.auth.validation.currentPasswordRequired
    if (!newPassword) next.new_password = t.auth.validation.newPasswordRequired
    else if (newPassword.length < 8) next.new_password = t.auth.validation.passwordMin
    if (confirmPassword !== newPassword) next.confirmPassword = t.auth.validation.confirmPasswordMismatch
    if (Object.keys(next).length > 0) {
      setFieldErrors(next)
      return
    }

    setIsSaving(true)
    try {
      const res = await authApi.changePassword({
        user_id: userId,
        current_password: currentPassword,
        new_password: newPassword,
      })
      setSuccess(res.message || t.auth.account.changePasswordSuccess)
      ;(e.currentTarget as HTMLFormElement).reset()
    } catch (err) {
      const fe = getFieldErrors(err)
      if (Object.keys(fe).length > 0) setFieldErrors(fe)
      setError(getErrorMessage(err))
    } finally {
      setIsSaving(false)
    }
  }

  return { isSaving, error, fieldErrors, success, onSubmit }
}
