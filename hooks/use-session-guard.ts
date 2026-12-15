'use client'

import { useEffect, useSyncExternalStore } from 'react'
import { useRouter } from 'next/navigation'
import { getSession, type Session } from '@/lib/session'

const emptySubscribe = () => () => {}
const getServerSnapshot = () => undefined as Session | null | undefined

let cachedKey: string | null = null
let cachedValue: Session | null = null

function getClientSnapshot(): Session | null {
  if (typeof window === 'undefined') return null
  const key = [
    localStorage.getItem('session_token') ?? '',
    localStorage.getItem('access_token') ?? '',
    localStorage.getItem('user_id') ?? '',
    localStorage.getItem('username') ?? '',
    localStorage.getItem('user_name') ?? '',
    localStorage.getItem('role_codes') ?? '',
  ].join('\u0000')

  if (key === cachedKey) return cachedValue
  cachedKey = key
  cachedValue = getSession()
  return cachedValue
}

export function useSessionGuard() {
  const router = useRouter()
  const session = useSyncExternalStore(emptySubscribe, getClientSnapshot, getServerSnapshot)

  useEffect(() => {
    if (session === null) router.replace('/login')
  }, [router, session])

  return {
    session: session ?? null,
    isChecking: session === undefined,
  }
}
