export interface LoginRequest {
  identifier: string
  password: string
  ip_address?: string | null
  user_agent?: string | null
}

export interface LoginResponse {
  access_token: string
  refresh_token: string
  token_type: string
  expires_in: number
}

export interface RegisterRequest {
  username: string
  password: string
  full_name: string
  email?: string | null
  phone?: string | null
  role_code?: string | null
}

export interface RegisterResponse {
  user_id: number
  username: string
  is_verified: boolean
  verification_token: string
  role_code: string
}

export interface PasswordResetTokenResponse {
  reset_token: string
  channel: string
  expires_at: string
}

export interface UserPermissionsResponse {
  user_id: number
  permissions: string[]
}

export interface AssignRoleRequest {
  user_id: number
  role_code: string
  assigned_by?: number | null
}

export interface MeResponse {
  user_id: number
  username: string
  full_name: string
  email?: string | null
  phone?: string | null
  is_active: boolean
  is_verified: boolean
  must_change_password: boolean
  role_codes: string[]
  permissions: string[]
}

export interface ResendVerificationRequest {
  identifier: string
  channel?: string | null
}

export interface ResendVerificationResponse {
  verification_token: string
  channel: string
  expires_at: string
}

export interface UserSessionItem {
  id: string
  device_info?: string | null
  ip_address?: string | null
  expires_at: string
  last_used_at?: string | null
  revoked_at?: string | null
  created_at: string
}

export interface MenuItem {
  code: string
  label: string
  path: string
  icon: string
  group: string
}

export interface UserMenusResponse {
  user_id: number
  role_codes: string[]
  menus: MenuItem[]
}

export interface UpsertMenuRequest {
  code: string
  label: string
  path: string
  icon?: string | null
  group?: string | null
  sort_order?: number | null
  is_active?: boolean | null
}

export interface AssignRoleMenusRequest {
  role_code: string
  menu_codes: string[]
}

export interface AdminUserItem {
  id: number
  username: string
  full_name: string
  email?: string | null
  phone?: string | null
  is_active: boolean
  is_verified: boolean
  failed_login_attempts: number
  locked_until?: string | null
  last_login_at?: string | null
  created_at: string
}

export interface UpdateUserStatusRequest {
  is_active?: boolean | null
  is_verified?: boolean | null
  unlock?: boolean | null
}

export interface RoleItem {
  id: number
  code: string
  name: string
  description?: string | null
}

export interface PermissionItem {
  id: number
  code: string
  name: string
  description?: string | null
}

export interface AuditLogItem {
  id: number
  user_id?: number | null
  event_type: string
  ip_address?: string | null
  user_agent?: string | null
  metadata: Record<string, unknown>
  created_at: string
}
