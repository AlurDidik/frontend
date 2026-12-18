'use client'

import { useState } from 'react'
import { invalidateRbacCache } from '@/components/auth/permission-guard'
import { authApi } from '@/lib/auth-api'
import { clearSession, clearSessionCookie } from '@/lib/session'

export function useLogout(userId?: number) {
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  const logout = async () => {
    setIsLoggingOut(true)
    try {
      if (userId) {
        await authApi.logout({ user_id: userId })
      }
    } catch {
      // local logout still proceeds
    } finally {
      clearSession()
      invalidateRbacCache()
      try {
        await clearSessionCookie()
      } catch {
        // ignore cookie clear failure; hard redirect still proceeds
      }
      if (typeof window !== 'undefined') {
        window.location.replace('/login')
      }
      setIsLoggingOut(false)
    }
  }

  return { logout, isLoggingOut }
}
