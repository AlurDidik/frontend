/** Permission codes aligned with backend docs/rbac-menu-matrix.md. */
export const PERMISSIONS = {
  ACADEMIC_MASTER_READ: 'academic.master.read',
  ACADEMIC_MASTER_MANAGE: 'academic.master.manage',
  ADMISSION_READ: 'admission.read',
  ADMISSION_MANAGE: 'admission.manage',
  AUTH_AUDIT_READ: 'auth.audit.read',
  AUTH_MENUS_MANAGE: 'auth.menus.manage',
  AUTH_PERMISSIONS_READ: 'auth.permissions.read',
  AUTH_PERMISSIONS_MANAGE: 'auth.permissions.manage',
  AUTH_ROLES_READ: 'auth.roles.read',
  AUTH_ROLES_MANAGE: 'auth.roles.manage',
  AUTH_USERS_READ: 'auth.users.read',
  AUTH_USERS_MANAGE: 'auth.users.manage',
  GRADING_READ: 'grading.read',
  GRADING_MANAGE: 'grading.manage',
  GUARDIAN_CHILD_READ: 'guardian.child.read',
  PPDB_PUBLIC_APPLY: 'ppdb.public.apply',
  REPORT_READ: 'report.read',
  REPORT_MANAGE: 'report.manage',
  STUDENT_SELF_READ: 'student.self.read',
  TEACHER_RECRUITMENT_READ: 'teacher_recruitment.read',
  TEACHER_RECRUITMENT_MANAGE: 'teacher_recruitment.manage',
  TRANSFER_READ: 'transfer.read',
  TRANSFER_MANAGE: 'transfer.manage',
} as const

export type PermissionCode = (typeof PERMISSIONS)[keyof typeof PERMISSIONS]

export function hasPermission(userPermissions: readonly string[], required: string): boolean {
  return userPermissions.includes(required)
}

export function hasAnyPermission(
  userPermissions: readonly string[],
  required: readonly string[]
): boolean {
  if (required.length === 0) return true
  return required.some((perm) => userPermissions.includes(perm))
}

export function hasAllPermissions(
  userPermissions: readonly string[],
  required: readonly string[]
): boolean {
  if (required.length === 0) return true
  return required.every((perm) => userPermissions.includes(perm))
}

export function hasAnyRole(userRoles: readonly string[], required: readonly string[]): boolean {
  if (required.length === 0) return true
  return required.some((role) => userRoles.includes(role))
}
