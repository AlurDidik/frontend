'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { authApi } from '@/lib/auth-api'
import { clearSession, clearSessionCookie } from '@/lib/session'

export function useLogout(userId?: number) {
  const router = useRouter()
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  const logout = async () => {
    if (!userId) return
    setIsLoggingOut(true)
    try {
      await authApi.logout({ user_id: userId })
    } catch {
      // local logout still proceeds
    } finally {
      clearSession()
      await clearSessionCookie()
      router.replace('/login')
      setIsLoggingOut(false)
    }
  }

  return { logout, isLoggingOut }
}
