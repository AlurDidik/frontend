'use client'

import * as React from 'react'
import { authApi, getErrorMessage, type MenuItem } from '@/lib/auth-api'
import { clearMenus, loadMenus, saveMenus } from '@/lib/session'

type LoadState = 'idle' | 'loading' | 'ready' | 'error'

// Hydrate from the session-scoped localStorage cache written at login.
// This prevents additional /auth/menus hits after hard navigation / page reloads.
let cachedMenus: MenuItem[] | null = typeof window !== 'undefined' ? loadMenus() : null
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
        saveMenus(cachedMenus)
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
  clearMenus()
  notify()
}

export function setMenusCache(menus: MenuItem[]) {
  cachedMenus = menus
  saveMenus(menus)
  notify()
}

export function flattenMenuItems(items: MenuItem[]): MenuItem[] {
  const out: MenuItem[] = []
  const walk = (nodes: MenuItem[]) => {
    for (const node of nodes) {
      out.push(node)
      if (node.children?.length) walk(node.children)
    }
  }
  walk(items)
  return out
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
    flatMenus: flattenMenuItems(menus),
    status,
    error,
    isLoading: status === 'loading' || (status === 'idle' && enabled),
    reload: () => load(true),
  }
}
