'use client'

import { useState } from 'react'
import { authApi, getErrorMessage, getFieldErrors } from '@/lib/auth-api'
import { t } from '@/lib/locales'

type Step = 'request' | 'confirm'

export function useForgotPasswordForm() {
  const [step, setStep] = useState<Step>('request')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [identifier, setIdentifier] = useState('')
  const [channel, setChannel] = useState('email')
  const [resetToken, setResetToken] = useState('')
  const [issuedToken, setIssuedToken] = useState<string | null>(null)
  const [expiresAt, setExpiresAt] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const onRequest = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)
    setFieldErrors({})
    const id = identifier.trim()
    if (!id) {
      setFieldErrors({ identifier: t.auth.validation.identifierRequired })
      return
    }
    setIsLoading(true)
    try {
      const res = await authApi.requestPasswordReset({
        identifier: id,
        channel,
        user_agent: typeof navigator !== 'undefined' ? navigator.userAgent : undefined,
      })
      setIssuedToken(res.reset_token)
      setResetToken(res.reset_token)
      setExpiresAt(res.expires_at)
      setStep('confirm')
    } catch (err) {
      setFieldErrors(getFieldErrors(err))
      setError(getErrorMessage(err))
    } finally {
      setIsLoading(false)
    }
  }

  const onConfirm = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)
    setFieldErrors({})
    const form = new FormData(e.currentTarget)
    const token = resetToken.trim()
    const newPassword = (form.get('newPassword') as string) || ''
    const confirm = (form.get('confirmPassword') as string) || ''

    const next: Record<string, string> = {}
    if (!token) next.token = t.auth.validation.resetTokenRequired
    if (!newPassword) next.new_password = t.auth.validation.newPasswordRequired
    else if (newPassword.length < 8) next.new_password = t.auth.validation.passwordMin
    if (confirm !== newPassword) next.confirmPassword = t.auth.validation.confirmPasswordMismatch
    if (Object.keys(next).length > 0) {
      setFieldErrors(next)
      return
    }

    setIsLoading(true)
    try {
      const res = await authApi.confirmPasswordReset({
        token,
        new_password: newPassword,
        user_agent: typeof navigator !== 'undefined' ? navigator.userAgent : undefined,
      })
      setSuccess(res.message || t.auth.forgotPassword.successMessage)
    } catch (err) {
      setFieldErrors(getFieldErrors(err))
      setError(getErrorMessage(err))
    } finally {
      setIsLoading(false)
    }
  }

  const backToRequest = () => {
    setStep('request')
    setError(null)
    setFieldErrors({})
  }

  return {
    step,
    isLoading,
    error,
    fieldErrors,
    identifier,
    setIdentifier,
    channel,
    setChannel,
    resetToken,
    setResetToken,
    issuedToken,
    expiresAt,
    success,
    onRequest,
    onConfirm,
    backToRequest,
  }
}
