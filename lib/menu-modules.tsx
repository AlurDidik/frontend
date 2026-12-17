import type { ComponentType } from 'react'

import { DashboardContent } from '@/components/dashboard/dashboard-content'

/**
 * Registry of implemented menu modules keyed by backend menu `code`.
 * Keep keys aligned with `backend/docs/rbac-menu-matrix.md` / seeded menu codes.
 *
 * Routes may exist in the menu matrix before the frontend module is implemented.
 * Unregistered codes fall back to a "module not available yet" screen.
 */
export const MENU_MODULES: Record<string, ComponentType> = {
  dashboard: DashboardContent,
  // account: implemented as dedicated route (/akun) for now
  // admin_roles: implemented as dedicated route (/admin/roles) for now
}

export function hasMenuModule(code: string): boolean {
  return Object.prototype.hasOwnProperty.call(MENU_MODULES, code)
}
