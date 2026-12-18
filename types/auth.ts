import type { MessageResponse, PaginatedResponse } from './api'

export interface LoginRequest {
  identifier: string;
  ip_address?: string | null;
  password: string;
  remember_me?: boolean;
  user_agent?: string | null;
}

export interface LoginResponse {
  access_token: string;
  expires_in: number;
  refresh_expires_in: number;
  refresh_token: string;
  remember_me: boolean;
  token_type: string;
}

export interface RegisterRequest {
  email?: string | null;
  full_name: string;
  password: string;
  phone?: string | null;
  role_code?: string | null;
  username: string;
}

export interface RegisterResponse {
  is_verified: boolean;
  role_code: string;
  user_id: number;
  username: string;
  verification_token: string;
}

export interface VerifyAccountRequest {
  ip_address?: string | null;
  token: string;
  user_agent?: string | null;
}

export interface ResendVerificationRequest {
  channel?: string | null;
  identifier: string;
}

export interface ResendVerificationResponse {
  channel: string;
  expires_at: string;
  verification_token: string;
}

export interface PasswordResetRequestBody {
  channel: string;
  identifier: string;
  ip_address?: string | null;
  user_agent?: string | null;
}

export interface PasswordResetTokenResponse {
  channel: string;
  expires_at: string;
  reset_token: string;
}

export interface PasswordResetConfirmBody {
  ip_address?: string | null;
  new_password: string;
  token: string;
  user_agent?: string | null;
}

export interface ChangePasswordRequest {
  current_password: string;
  new_password: string;
  user_id?: number | null;
}

export interface RefreshSessionRequest {
  ip_address?: string | null;
  refresh_token: string;
  user_agent?: string | null;
}

export interface LogoutRequest {
  user_id?: number | null;
}

export interface MeResponse {
  email?: string | null;
  full_name: string;
  is_active: boolean;
  is_verified: boolean;
  must_change_password: boolean;
  permissions: string[];
  phone?: string | null;
  role_codes: string[];
  user_id: number;
  username: string;
}

export interface UserPermissionsResponse {
  permissions: string[];
  user_id: number;
}

export interface AssignRoleRequest {
  assigned_by?: number | null;
  role_code: string;
  user_id: number;
}

export interface AssignRolePermissionsRequest {
  permission_codes: string[];
}

export interface UserSessionItem {
  created_at: string;
  device_info?: string | null;
  expires_at: string;
  id: string;
  ip_address?: string | null;
  last_used_at?: string | null;
  revoked_at?: string | null;
}

export interface MenuItem {
  children: MenuItem[];
  code: string;
  group: string;
  icon: string;
  id: number;
  is_active: boolean;
  label: string;
  parent_id?: number | null;
  path: string;
  sort_order: number;
}

export interface UserMenusResponse {
  menus: MenuItem[];
  role_codes: string[];
  user_id: number;
}

export interface UpsertMenuRequest {
  code: string;
  group?: string | null;
  icon?: string | null;
  is_active?: boolean | null;
  label: string;
  parent_id?: number | null;
  path: string;
  sort_order?: number | null;
}

export interface UpdateMenuRequest {
  clear_parent?: boolean | null;
  group?: string | null;
  icon?: string | null;
  is_active?: boolean | null;
  label?: string | null;
  parent_id?: number | null;
  path?: string | null;
  sort_order?: number | null;
}

export interface AssignRoleMenusRequest {
  menu_codes: string[];
  role_code: string;
}

export interface AdminUserItem {
  created_at: string;
  email?: string | null;
  failed_login_attempts: number;
  full_name: string;
  id: number;
  is_active: boolean;
  is_verified: boolean;
  last_login_at?: string | null;
  locked_until?: string | null;
  phone?: string | null;
  username: string;
}

export interface UpdateUserStatusRequest {
  is_active?: boolean | null;
  is_verified?: boolean | null;
  unlock?: boolean | null;
}

export interface RoleItem {
  code: string;
  description?: string | null;
  id: number;
  name: string;
}

export interface PermissionItem {
  code: string;
  description?: string | null;
  id: number;
  name: string;
}

export interface AuditLogItem {
  created_at: string;
  event_type: string;
  id: number;
  ip_address?: string | null;
  user_agent?: string | null;
  user_id?: number | null;
}

export type PaginatedUsersResponse = PaginatedResponse<AdminUserItem>;
export type PaginatedSessionsResponse = PaginatedResponse<UserSessionItem>;
export type PaginatedAuditLogsResponse = PaginatedResponse<AuditLogItem>;
