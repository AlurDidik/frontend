'use client'

import { useState } from 'react'
import { authApi, getErrorMessage } from '@/lib/auth-api'

export function usePermissions(userId?: number) {
  const [permissions, setPermissions] = useState<string[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const load = async () => {
    if (!userId) return
    setIsLoading(true)
    setError(null)
    try {
      const res = await authApi.permissions(userId)
      setPermissions(res.permissions ?? [])
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setIsLoading(false)
    }
  }

  return { permissions, error, isLoading, load }
}
