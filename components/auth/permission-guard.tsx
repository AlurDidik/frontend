'use client'

import * as React from 'react'
import { authApi } from '@/lib/auth-api'
import { hasAllPermissions, hasAnyPermission, hasAnyRole } from '@/lib/rbac'
import { decodeJwtClaims, getSession } from '@/lib/session'

export type PermissionGuardProps = {
  /** Render children if user has at least one of these permissions. */
  anyOf?: readonly string[]
  /** Render children only if user has all of these permissions. */
  allOf?: readonly string[]
  /** Optional role filter (matches if user has any listed role). */
  roles?: readonly string[]
  /** Optional live permissions list (e.g. from /auth/me) overriding cached/JWT claims. */
  userPermissions?: readonly string[] | null
  /** Optional live roles list overriding cached/JWT claims. */
  userRoles?: readonly string[] | null
  /** Optional fallback when access is denied. */
  fallback?: React.ReactNode
  children: React.ReactNode
}

type RbacState = {
  userId: number
  roles: string[]
  permissions: string[]
}

let cachedRbac: RbacState | null = null
let inFlightRbac: Promise<RbacState | null> | null = null
const listeners = new Set<() => void>()

function notifyListeners() {
  for (const listener of listeners) listener()
}

function getSessionAccess(): RbacState {
  const session = getSession()
  if (!session) return { userId: 0, roles: [], permissions: [] }
  const decoded = session.accessToken ? decodeJwtClaims(session.accessToken) : null
  return {
    userId: session.userId,
    roles: session.roleCodes.length > 0 ? session.roleCodes : (decoded?.roleCodes ?? []),
    permissions: decoded?.permissions ?? [],
  }
}

async function fetchLiveRbac(userId: number): Promise<RbacState | null> {
  if (cachedRbac && cachedRbac.userId === userId) return cachedRbac
  if (!inFlightRbac) {
    inFlightRbac = authApi
      .me()
      .then((me) => {
        const next: RbacState = {
          userId: me.user_id || userId,
          roles: me.role_codes ?? [],
          permissions: me.permissions ?? [],
        }
        cachedRbac = next
        return next
      })
      .catch(() => null)
      .finally(() => {
        inFlightRbac = null
      })
  }
  return inFlightRbac
}

/** Clear cached RBAC permissions/roles and notify active hooks to re-sync from /auth/me. */
export function invalidateRbacCache() {
  cachedRbac = null
  inFlightRbac = null
  notifyListeners()
}

export function useRbac(
  overridePermissions?: readonly string[] | null,
  overrideRoles?: readonly string[] | null
) {
  const [sessionAccess, setSessionAccess] = React.useState<{
    roles: string[]
    permissions: string[]
    isLoaded: boolean
  }>({ roles: [], permissions: [], isLoaded: false })

  React.useEffect(() => {
    if (overridePermissions) return

    let active = true
    const sync = async () => {
      const initial = getSessionAccess()
      if (!active) return
      if (!initial.userId) {
        setSessionAccess({ roles: [], permissions: [], isLoaded: true })
        return
      }

      if (cachedRbac && cachedRbac.userId === initial.userId) {
        setSessionAccess({
          roles: cachedRbac.roles,
          permissions: cachedRbac.permissions,
          isLoaded: true,
        })
        return
      }

      setSessionAccess({
        roles: initial.roles,
        permissions: initial.permissions,
        isLoaded: true,
      })

      const live = await fetchLiveRbac(initial.userId)
      if (!active || !live) return
      setSessionAccess({
        roles: live.roles,
        permissions: live.permissions,
        isLoaded: true,
      })
    }

    const onInvalidate = () => {
      void sync()
    }

    listeners.add(onInvalidate)
    queueMicrotask(() => {
      void sync()
    })

    return () => {
      active = false
      listeners.delete(onInvalidate)
    }
  }, [overridePermissions])

  const permissions = overridePermissions ?? sessionAccess.permissions
  const roles = overrideRoles ?? sessionAccess.roles
  const isLoaded = Boolean(overridePermissions) || sessionAccess.isLoaded

  const can = React.useCallback(
    (perm: string) => permissions.includes(perm),
    [permissions]
  )
  const canAny = React.useCallback(
    (perms: readonly string[]) => hasAnyPermission(permissions, perms),
    [permissions]
  )
  const canAll = React.useCallback(
    (perms: readonly string[]) => hasAllPermissions(permissions, perms),
    [permissions]
  )
  const isAnyRole = React.useCallback(
    (targetRoles: readonly string[]) => hasAnyRole(roles, targetRoles),
    [roles]
  )

  return { permissions, roles, isLoaded, can, canAny, canAll, isAnyRole }
}

/** Conditionally renders UI cards, sections, or controls based on RBAC permissions. */
export function PermissionGuard({
  anyOf,
  allOf,
  roles: requiredRoles,
  userPermissions,
  userRoles,
  fallback = null,
  children,
}: PermissionGuardProps) {
  const { permissions, roles } = useRbac(userPermissions, userRoles)

  const allowedByAny = anyOf ? hasAnyPermission(permissions, anyOf) : true
  const allowedByAll = allOf ? hasAllPermissions(permissions, allOf) : true
  const allowedByRole = requiredRoles ? hasAnyRole(roles, requiredRoles) : true

  if (!allowedByAny || !allowedByAll || !allowedByRole) {
    return <>{fallback}</>
  }

  return <>{children}</>
}
