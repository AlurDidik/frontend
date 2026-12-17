'use client'

import * as React from 'react'
import { authApi, getErrorMessage, type MenuItem } from '@/lib/auth-api'

type LoadState = 'idle' | 'loading' | 'ready' | 'error'

let cachedMenus: MenuItem[] | null = null
let inFlight: Promise<MenuItem[]> | null = null
const listeners = new Set<() => void>()

function notify() {
  for (const l of listeners) l()
}

async function fetchMenus(force = false): Promise<MenuItem[]> {
  if (!force && cachedMenus) return cachedMenus
  if (!inFlight) {
    inFlight = authApi
      .menus()
      .then((res) => {
        cachedMenus = res.menus ?? []
        notify()
        return cachedMenus
      })
      .finally(() => {
        inFlight = null
      })
  }
  return inFlight
}

export function invalidateMenusCache() {
  cachedMenus = null
  notify()
}

export function setMenusCache(menus: MenuItem[]) {
  cachedMenus = menus
  notify()
}

export function useMenus(options?: { enabled?: boolean }) {
  const enabled = options?.enabled ?? true
  const [menus, setMenus] = React.useState<MenuItem[]>(cachedMenus ?? [])
  const [status, setStatus] = React.useState<LoadState>(cachedMenus ? 'ready' : 'idle')
  const [error, setError] = React.useState<string | null>(null)

  const load = React.useCallback(async (force = false) => {
    if (!enabled) return
    if (force) cachedMenus = null
    setStatus('loading')
    setError(null)
    try {
      const data = await fetchMenus(force)
      setMenus(data)
      setStatus('ready')
    } catch (err) {
      setError(getErrorMessage(err))
      setStatus('error')
    }
  }, [enabled])

  React.useEffect(() => {
    if (!enabled) return
    if (cachedMenus) {
      setMenus(cachedMenus)
      setStatus('ready')
      return
    }
    void load(false)
  }, [enabled, load])

  React.useEffect(() => {
    const onChange = () => {
      if (cachedMenus) {
        setMenus(cachedMenus)
        setStatus('ready')
        setError(null)
        return
      }
      // Cache was invalidated; refetch if this hook is active.
      if (enabled) void load(true)
    }
    listeners.add(onChange)
    return () => {
      listeners.delete(onChange)
    }
  }, [enabled, load])

  return {
    menus,
    status,
    error,
    isLoading: status === 'loading' || (status === 'idle' && enabled),
    reload: () => load(true),
  }
}
