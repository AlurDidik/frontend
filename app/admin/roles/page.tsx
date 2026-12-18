'use client'

import Link from 'next/link'
import { useCallback, useEffect, useRef, useState } from 'react'
import { IconLoader2, IconSearch, IconX } from '@tabler/icons-react'
import { AuthFeedback } from '@/components/auth/auth-feedback'
import { invalidateRbacCache, useRbac } from '@/components/auth/permission-guard'
import { Field } from '@/components/auth/field'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { TablePagination } from '@/components/ui/table-pagination'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { AppShell } from '@/components/layout/app-shell'
import { useDebouncedValue } from '@/hooks/use-debounced-value'
import { useSessionGuard } from '@/hooks/use-session-guard'
import { PERMISSIONS } from '@/lib/rbac'
import {
  authApi,
  getErrorMessage,
  type AdminUserItem,
  type AuditLogItem,
  type MenuItem,
  type PermissionItem,
  type RoleItem,
} from '@/lib/auth-api'
import { invalidateMenusCache } from '@/hooks/use-menus'
import { t } from '@/lib/locales'
import { toast, toastApiError } from '@/lib/toast'

const copy = t.admin.roles

const AVAILABLE_ROLES = [
  'ADMIN',
  'OPERATOR',
  'TEACHER',
  'HOMEROOM_TEACHER',
  'STUDENT',
  'GUARDIAN',
  'APPLICANT',
]

const PAGE_SIZE = 10

type FlatMenuOption = {
  item: MenuItem
  depth: number
}

function flattenMenuTree(items: MenuItem[], depth = 0): FlatMenuOption[] {
  const out: FlatMenuOption[] = []
  for (const item of items) {
    out.push({ item, depth })
    if (item.children?.length) {
      out.push(...flattenMenuTree(item.children, depth + 1))
    }
  }
  return out
}

export default function AdminIamPage() {
  const { session, isChecking } = useSessionGuard()
  const { canAny, isLoaded: rbacLoaded } = useRbac()
  const canAccessAdminIam = canAny([
    PERMISSIONS.AUTH_ROLES_READ,
    PERMISSIONS.AUTH_ROLES_MANAGE,
    PERMISSIONS.AUTH_PERMISSIONS_READ,
    PERMISSIONS.AUTH_PERMISSIONS_MANAGE,
    PERMISSIONS.AUTH_USERS_READ,
    PERMISSIONS.AUTH_USERS_MANAGE,
    PERMISSIONS.AUTH_MENUS_MANAGE,
    PERMISSIONS.AUTH_AUDIT_READ,
  ])

  // Assign Role state
  const [targetUserId, setTargetUserId] = useState('')
  const [roleCode, setRoleCode] = useState('OPERATOR')
  const [assignError, setAssignError] = useState<string | null>(null)
  const [assignSuccess, setAssignSuccess] = useState<string | null>(null)
  const [isAssigning, setIsAssigning] = useState(false)

  // Users tab state
  const [users, setUsers] = useState<AdminUserItem[]>([])
  const [userSearch, setUserSearch] = useState('')
  const debouncedUserSearch = useDebouncedValue(userSearch, 350)
  const hasMountedSearchRef = useRef(false)
  const [usersPage, setUsersPage] = useState(1)
  const [usersTotal, setUsersTotal] = useState(0)
  const [loadingUsers, setLoadingUsers] = useState(false)
  const [loadingInitialData, setLoadingInitialData] = useState(true)

  // Roles & Permissions tab state
  const [roles, setRoles] = useState<RoleItem[]>([])
  const [permissions, setPermissions] = useState<PermissionItem[]>([])
  const [selectedRoleId, setSelectedRoleId] = useState<string>('')
  const [permCodesInput, setPermCodesInput] = useState('')

  // Menus tab state
  const [menus, setMenus] = useState<MenuItem[]>([])
  const [menuCode, setMenuCode] = useState('')
  const [menuLabel, setMenuLabel] = useState('')
  const [menuPath, setMenuPath] = useState('')
  const [menuGroup, setMenuGroup] = useState<string>(copy.menus.defaultGroup)
  const [menuParentId, setMenuParentId] = useState('')
  const [editingMenuId, setEditingMenuId] = useState<number | null>(null)
  const [roleMenuTarget, setRoleMenuTarget] = useState('OPERATOR')
  const [selectedRoleMenuCodes, setSelectedRoleMenuCodes] = useState<string[]>([])

  // Audit logs tab state
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([])
  const [auditPage, setAuditPage] = useState(1)
  const [auditTotal, setAuditTotal] = useState(0)
  const [loadingAudit, setLoadingAudit] = useState(false)

  // Confirmation dialog state for destructive actions
  const [confirmTarget, setConfirmTarget] = useState<
    | { type: 'user'; item: AdminUserItem }
    | { type: 'menu'; item: MenuItem }
    | null
  >(null)
  const [isDeletingTarget, setIsDeletingTarget] = useState(false)

  const loadUsers = useCallback(async (search?: string, page = 1) => {
    setLoadingUsers(true)
    try {
      const data = await authApi.users({
        search: search?.trim() || undefined,
        page,
        per_page: PAGE_SIZE,
      })
      setUsers(data.items)
      setUsersPage(data.page)
      setUsersTotal(data.totalItems)
    } catch (err) {
      toastApiError(err, copy.users.loadErrorToast)
    } finally {
      setLoadingUsers(false)
    }
  }, [])

  useEffect(() => {
    if (!session || loadingInitialData) return
    if (!hasMountedSearchRef.current) {
      hasMountedSearchRef.current = true
      return
    }
    void loadUsers(debouncedUserSearch, 1)
  }, [debouncedUserSearch, loadUsers, loadingInitialData, session])

  const loadMenus = useCallback(async () => {
    try {
      const res = await authApi.listMenus({ tree: true })
      setMenus(res)
      invalidateMenusCache()
    } catch (err) {
      toastApiError(err, copy.menus.loadErrorToast)
    }
  }, [])

  const loadAuditLogs = useCallback(async (page = 1) => {
    setLoadingAudit(true)
    try {
      const data = await authApi.auditLogs({ page, per_page: PAGE_SIZE })
      setAuditLogs(data.items)
      setAuditPage(data.page)
      setAuditTotal(data.totalItems)
    } catch (err) {
      toastApiError(err, copy.audit.loadErrorToast)
    } finally {
      setLoadingAudit(false)
    }
  }, [])

  useEffect(() => {
    if (!session || !rbacLoaded || !canAccessAdminIam) return
    let active = true
    Promise.all([
      authApi.users({ page: 1, per_page: PAGE_SIZE }),
      authApi.roles(),
      authApi.permissionsCatalog(),
      authApi.listMenus({ tree: true }),
      authApi.auditLogs({ page: 1, per_page: PAGE_SIZE }),
    ])
      .then(([u, r, p, m, a]) => {
        if (!active) return
        setUsers(u.items)
        setUsersPage(u.page)
        setUsersTotal(u.totalItems)
        setRoles(r)
        setPermissions(p)
        if (r.length > 0) setSelectedRoleId((prev) => prev || String(r[0].id))
        setMenus(m)
        setAuditLogs(a.items)
        setAuditPage(a.page)
        setAuditTotal(a.totalItems)
      })
      .catch((err) => {
        if (active) toastApiError(err, 'Gagal memuat data IAM')
      })
      .finally(() => {
        if (active) setLoadingInitialData(false)
      })
    return () => {
      active = false
    }
  }, [canAccessAdminIam, rbacLoaded, session])

  if (isChecking || !session) {
    return (
      <AppShell title={copy.shellTitle} description={t.dashboard.dynamicMenu.checkingDescription}>
        <div className="space-y-5 px-4 lg:px-6" aria-label={t.dashboard.dynamicMenu.checkingAriaLabel} aria-busy="true">
          <Skeleton className="h-10 w-full rounded-xl" />
          <div className="grid gap-5 lg:grid-cols-2">
            {Array.from({ length: 2 }).map((_, i) => (
              <Card key={i} className="border-border/80">
                <CardContent className="space-y-4 p-5">
                  <Skeleton className="h-6 w-2/5" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-1/3" />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </AppShell>
    )
  }

  if (rbacLoaded && !canAccessAdminIam) {
    return (
      <AppShell title={copy.shellTitle} description={copy.shellDescription}>
        <div className="px-4 lg:px-6">
          <Card className="max-w-lg border-border/80 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">{copy.accessDenied.title}</CardTitle>
              <CardDescription>{copy.accessDenied.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild size="sm">
                <Link href="/dashboard">{copy.accessDenied.backToDashboard}</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </AppShell>
    )
  }

  if (loadingInitialData) {
    return (
      <AppShell title={copy.loadingShellTitle} description={copy.loadingShellDescription}>
        <div className="space-y-5 px-4 lg:px-6" aria-label={copy.loadingAriaLabel} aria-busy="true">
          <Skeleton className="h-10 w-full rounded-xl" />
          <div className="grid gap-5 lg:grid-cols-2">
            {Array.from({ length: 2 }).map((_, i) => (
              <Card key={i} className="border-border/80">
                <CardContent className="space-y-4 p-5">
                  <Skeleton className="h-6 w-2/5" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-24 w-full rounded-lg" />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </AppShell>
    )
  }

  const onAssignRole = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setAssignError(null)
    setAssignSuccess(null)
    const parsedId = Number(targetUserId)
    if (!Number.isInteger(parsedId) || parsedId <= 0) {
      setAssignError(copy.assignRole.invalidUserId)
      return
    }
    setIsAssigning(true)
    try {
      const res = await authApi.assignRole({
        user_id: parsedId,
        role_code: roleCode,
        assigned_by: session.userId,
      })
      setAssignSuccess(copy.assignRole.successMessage(res.message, parsedId, roleCode))
      setTargetUserId('')
      if (parsedId === session.userId) invalidateRbacCache()
      toast({ variant: 'success', title: copy.assignRole.successToast })
    } catch (err) {
      setAssignError(getErrorMessage(err))
      toastApiError(err, copy.assignRole.errorToast)
    } finally {
      setIsAssigning(false)
    }
  }

  const onToggleUserStatus = async (u: AdminUserItem, patch: { is_active?: boolean; unlock?: boolean }) => {
    try {
      await authApi.updateUserStatus(u.id, patch)
      toast({ variant: 'success', title: copy.users.statusUpdatedToast(u.username) })
      await loadUsers(userSearch, usersPage)
    } catch (err) {
      toastApiError(err, copy.users.statusErrorToast)
    }
  }

  const onConfirmDelete = async () => {
    if (!confirmTarget) return
    setIsDeletingTarget(true)
    try {
      if (confirmTarget.type === 'user') {
        const u = confirmTarget.item
        await authApi.deleteUser(u.id)
        toast({ variant: 'success', title: copy.users.deleteSuccessToast(u.username) })
        await loadUsers(userSearch, usersPage)
      } else {
        const m = confirmTarget.item
        await authApi.deleteMenu(m.id)
        toast({ variant: 'success', title: copy.menus.deleteSuccessToast(m.code) })
        if (editingMenuId === m.id) resetMenuForm()
        await loadMenus()
      }
      setConfirmTarget(null)
    } catch (err) {
      toastApiError(
        err,
        confirmTarget.type === 'user' ? copy.users.deleteErrorToast : copy.menus.deleteErrorToast
      )
    } finally {
      setIsDeletingTarget(false)
    }
  }

  const onAssignRolePerms = async (e: React.FormEvent) => {
    e.preventDefault()
    const rid = Number(selectedRoleId)
    if (!Number.isInteger(rid) || rid <= 0) return
    const codes = permCodesInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
    try {
      await authApi.assignRolePermissions(rid, codes)
      invalidateRbacCache()
      toast({ variant: 'success', title: copy.rolePermissions.successToast })
    } catch (err) {
      toastApiError(err, copy.rolePermissions.errorToast)
    }
  }

  const resetMenuForm = () => {
    setEditingMenuId(null)
    setMenuCode('')
    setMenuLabel('')
    setMenuPath('')
    setMenuGroup(copy.menus.defaultGroup)
    setMenuParentId('')
  }

  const onUpsertMenu = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!menuLabel.trim() || !menuPath.trim() || (!editingMenuId && !menuCode.trim())) {
      toast({ variant: 'destructive', title: copy.menus.validationRequired })
      return
    }
    const parentId = menuParentId.trim() ? Number(menuParentId) : null
    if (menuParentId.trim() && (!Number.isInteger(parentId) || (parentId as number) <= 0)) {
      toast({ variant: 'destructive', title: copy.menus.validationParentId })
      return
    }
    try {
      if (editingMenuId) {
        await authApi.updateMenu(editingMenuId, {
          label: menuLabel.trim(),
          path: menuPath.trim(),
          group: menuGroup.trim() || copy.menus.defaultGroup,
          parent_id: parentId,
          clear_parent: parentId === null,
        })
        toast({ variant: 'success', title: copy.menus.updateSuccessToast(editingMenuId) })
      } else {
        await authApi.upsertMenu({
          code: menuCode.trim(),
          label: menuLabel.trim(),
          path: menuPath.trim(),
          group: menuGroup.trim() || copy.menus.defaultGroup,
          parent_id: parentId,
        })
        toast({ variant: 'success', title: copy.menus.createSuccessToast(menuCode.trim()) })
      }
      resetMenuForm()
      await loadMenus()
    } catch (err) {
      toastApiError(err, copy.menus.saveErrorToast)
    }
  }

  const onEditMenu = (m: MenuItem) => {
    setEditingMenuId(m.id)
    setMenuCode(m.code)
    setMenuLabel(m.label)
    setMenuPath(m.path)
    setMenuGroup(m.group || copy.menus.defaultGroup)
    setMenuParentId(m.parent_id ? String(m.parent_id) : '')
  }

  const onAssignRoleMenus = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await authApi.assignRoleMenus({ role_code: roleMenuTarget, menu_codes: selectedRoleMenuCodes })
      toast({ variant: 'success', title: copy.menus.roleMenuSuccessToast(roleMenuTarget) })
      await loadMenus()
    } catch (err) {
      toastApiError(err, copy.menus.roleMenuErrorToast)
    }
  }

  const flatMenuOptions = flattenMenuTree(menus)
  const roleOptions = roles.length > 0 ? roles.map((r) => r.code) : AVAILABLE_ROLES

  const toggleRoleMenuCode = (code: string, checked: boolean) => {
    setSelectedRoleMenuCodes((prev) =>
      checked ? (prev.includes(code) ? prev : [...prev, code]) : prev.filter((c) => c !== code)
    )
  }

  return (
    <AppShell title={copy.shellTitle} description={copy.shellDescription}>
      <div className="space-y-6 px-4 lg:px-6">
        <div className="space-y-1">
          <p className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">{copy.eyebrow}</p>
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">{copy.heading}</h2>
          <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
            {copy.subheading}
          </p>
        </div>
        <Tabs defaultValue="roles" className="gap-5">
          <TabsList className="w-full justify-start overflow-x-auto sm:w-fit">
            <TabsTrigger value="roles">{copy.tabs.roles}</TabsTrigger>
            <TabsTrigger value="users">{copy.tabs.users}</TabsTrigger>
            <TabsTrigger value="menus">{copy.tabs.menus}</TabsTrigger>
            <TabsTrigger value="audit">{copy.tabs.audit}</TabsTrigger>
          </TabsList>

          <TabsContent value="roles" className="grid gap-6 lg:grid-cols-2">
            <Card className="flex flex-col border-border/80 shadow-sm">
              <CardHeader className="border-b border-border/60 pb-4">
                <CardTitle className="text-lg">{copy.assignRole.title}</CardTitle>
                <CardDescription>
                  {copy.assignRole.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-1 pt-5">
                <form onSubmit={onAssignRole} className="flex h-full flex-col gap-4" noValidate>
                  {assignError ? <AuthFeedback variant="error">{assignError}</AuthFeedback> : null}
                  {assignSuccess ? <AuthFeedback variant="success">{assignSuccess}</AuthFeedback> : null}
                  <Field label={copy.assignRole.userIdLabel} htmlFor="targetUserId">
                    <Input
                      id="targetUserId"
                      type="number"
                      min={1}
                      value={targetUserId}
                      onChange={(e) => setTargetUserId(e.target.value)}
                      placeholder={copy.assignRole.userIdPlaceholder}
                    />
                  </Field>
                  <Field label={copy.assignRole.roleLabel} htmlFor="roleCode">
                    <select
                      id="roleCode"
                      value={roleCode}
                      onChange={(e) => setRoleCode(e.target.value)}
                      className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {roleOptions.map((code) => (
                        <option key={code} value={code}>
                          {code}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Button type="submit" className="mt-auto w-full" disabled={isAssigning}>
                    {isAssigning ? copy.assignRole.submitting : copy.assignRole.submit}
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card className="flex flex-col border-border/80 shadow-sm">
              <CardHeader className="border-b border-border/60 pb-4">
                <CardTitle className="text-lg">{copy.rolePermissions.title}</CardTitle>
                <CardDescription>
                  {copy.rolePermissions.description(roles.length, permissions.length)}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-1 pt-5">
                <form onSubmit={onAssignRolePerms} className="flex h-full flex-col gap-4">
                  <Field label={copy.rolePermissions.selectRoleLabel} htmlFor="permRoleId">
                    <select
                      id="permRoleId"
                      value={selectedRoleId}
                      onChange={(e) => setSelectedRoleId(e.target.value)}
                      className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {roles.map((r) => (
                        <option key={r.id} value={String(r.id)}>
                          {r.code} — {r.name}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field
                    label={copy.rolePermissions.permCodesLabel}
                    htmlFor="permCodes"
                  >
                    <Input
                      id="permCodes"
                      value={permCodesInput}
                      onChange={(e) => setPermCodesInput(e.target.value)}
                      placeholder={copy.rolePermissions.permCodesPlaceholder}
                    />
                  </Field>
                  <Button type="submit" variant="outline" className="mt-auto w-full">
                    {copy.rolePermissions.submit}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="users">
            <Card className="border-border/80 shadow-sm">
              <CardHeader>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <CardTitle className="text-lg">{copy.users.title}</CardTitle>
                    <CardDescription>
                      {copy.users.description}
                    </CardDescription>
                  </div>
                  <div className="relative w-full sm:w-64">
                    <IconSearch
                      className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <Input
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      placeholder={copy.users.searchPlaceholder}
                      aria-label={copy.users.searchAriaLabel}
                      className="h-9 w-full pr-9 pl-9"
                    />
                    {loadingUsers ? (
                      <IconLoader2
                        className="absolute top-1/2 right-3 size-4 -translate-y-1/2 animate-spin text-muted-foreground"
                        aria-hidden="true"
                      />
                    ) : userSearch ? (
                      <button
                        type="button"
                        onClick={() => setUserSearch('')}
                        aria-label={copy.users.clearSearchAriaLabel}
                        className="absolute top-1/2 right-2 flex size-6 -translate-y-1/2 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <IconX className="size-3.5" aria-hidden="true" />
                      </button>
                    ) : null}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{copy.users.columns.id}</TableHead>
                        <TableHead>{copy.users.columns.username}</TableHead>
                        <TableHead>{copy.users.columns.name}</TableHead>
                        <TableHead>{copy.users.columns.status}</TableHead>
                        <TableHead>{copy.users.columns.actions}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {loadingUsers ? (
                        Array.from({ length: 4 }).map((_, i) => (
                          <TableRow key={`user-skel-${i}`}>
                            <TableCell><Skeleton className="h-4 w-8" /></TableCell>
                            <TableCell><Skeleton className="h-4 w-28" /></TableCell>
                            <TableCell><Skeleton className="h-4 w-36" /></TableCell>
                            <TableCell><Skeleton className="h-5 w-16" /></TableCell>
                            <TableCell><Skeleton className="h-8 w-32" /></TableCell>
                          </TableRow>
                        ))
                      ) : users.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={5} className="py-8 text-center text-sm text-muted-foreground">
                            {userSearch.trim() ? (
                              <div className="space-y-2">
                                <p>{copy.users.emptySearch(userSearch.trim())}</p>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => setUserSearch('')}
                                >
                                  {copy.users.resetSearch}
                                </Button>
                              </div>
                            ) : (
                              copy.users.emptyList
                            )}
                          </TableCell>
                        </TableRow>
                      ) : (
                        users.map((u) => (
                          <TableRow key={u.id}>
                            <TableCell className="tabular-nums">{u.id}</TableCell>
                            <TableCell className="font-mono text-xs">{u.username}</TableCell>
                            <TableCell>{u.full_name}</TableCell>
                            <TableCell className="space-x-1">
                              <Badge variant={u.is_active ? 'default' : 'secondary'}>
                                {u.is_active ? copy.users.statusActive : copy.users.statusInactive}
                              </Badge>
                              {u.locked_until ? <Badge variant="destructive">{copy.users.statusLocked}</Badge> : null}
                            </TableCell>
                            <TableCell className="flex flex-wrap gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => onToggleUserStatus(u, { is_active: !u.is_active })}
                              >
                                {u.is_active ? copy.users.deactivate : copy.users.activate}
                              </Button>
                              {u.locked_until ? (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => onToggleUserStatus(u, { unlock: true })}
                                >
                                  {copy.users.unlock}
                                </Button>
                              ) : null}
                              <Button
                                size="sm"
                                variant="outline"
                                className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                onClick={() => setConfirmTarget({ type: 'user', item: u })}
                              >
                                {copy.users.delete}
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
                <TablePagination
                  page={usersPage}
                  pageSize={PAGE_SIZE}
                  totalItems={usersTotal}
                  onPageChange={(nextPage) => void loadUsers(debouncedUserSearch, nextPage)}
                  summaryLabel={copy.pagination.summary}
                  previousLabel={copy.pagination.previous}
                  nextLabel={copy.pagination.next}
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="menus" className="grid gap-6 lg:grid-cols-2">
            <Card className="border-border/80 shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg">{editingMenuId ? copy.menus.editTitle(editingMenuId) : copy.menus.createTitle}</CardTitle>
                <CardDescription>
                  {editingMenuId ? copy.menus.editDescription : copy.menus.createDescription}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={onUpsertMenu} className="space-y-3">
                  <Field label={copy.menus.codeLabel} htmlFor="menuCode">
                    <Input id="menuCode" value={menuCode} onChange={(e) => setMenuCode(e.target.value)} placeholder={copy.menus.codePlaceholder} disabled={!!editingMenuId} />
                  </Field>
                  <Field label={copy.menus.labelLabel} htmlFor="menuLabel">
                    <Input id="menuLabel" value={menuLabel} onChange={(e) => setMenuLabel(e.target.value)} placeholder={copy.menus.labelPlaceholder} />
                  </Field>
                  <Field label={copy.menus.pathLabel} htmlFor="menuPath">
                    <Input id="menuPath" value={menuPath} onChange={(e) => setMenuPath(e.target.value)} placeholder={copy.menus.pathPlaceholder} />
                  </Field>
                  <Field label={copy.menus.groupLabel} htmlFor="menuGroup">
                    <Input id="menuGroup" value={menuGroup} onChange={(e) => setMenuGroup(e.target.value)} placeholder={copy.menus.groupPlaceholder} />
                  </Field>
                  <Field label={copy.menus.parentIdLabel} htmlFor="menuParentId">
                    <Input id="menuParentId" type="number" min={1} value={menuParentId} onChange={(e) => setMenuParentId(e.target.value)} placeholder={copy.menus.parentIdPlaceholder} />
                  </Field>
                  <div className="flex gap-2">
                    <Button type="submit" className="flex-1">{editingMenuId ? copy.menus.updateSubmit : copy.menus.createSubmit}</Button>
                    {editingMenuId ? <Button type="button" variant="ghost" onClick={resetMenuForm}>{copy.menus.cancelEdit}</Button> : null}
                  </div>
                </form>
              </CardContent>
            </Card>

            <Card className="border-border/80 shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg">{copy.menus.roleMenusTitle(menus.length)}</CardTitle>
                <CardDescription>
                  {copy.menus.roleMenusDescription}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <form onSubmit={onAssignRoleMenus} className="space-y-4">
                  <Field label={copy.menus.roleMenuTargetLabel} htmlFor="roleMenuTarget">
                    <select
                      id="roleMenuTarget"
                      value={roleMenuTarget}
                      onChange={(e) => setRoleMenuTarget(e.target.value)}
                      className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {roleOptions.map((code) => (
                        <option key={code} value={code}>
                          {code}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-foreground">{copy.menus.roleMenuCodesLabel}</span>
                        <Badge variant="secondary" className="tabular-nums font-normal">
                          {copy.menus.selectedMenusCount(selectedRoleMenuCodes.length)}
                        </Badge>
                      </div>
                      {flatMenuOptions.length > 0 ? (
                        <div className="flex items-center gap-1">
                          <Button
                            type="button"
                            size="xs"
                            variant="ghost"
                            onClick={() => setSelectedRoleMenuCodes(flatMenuOptions.map(({ item }) => item.code))}
                          >
                            {copy.menus.selectAllMenus}
                          </Button>
                          <Button
                            type="button"
                            size="xs"
                            variant="ghost"
                            onClick={() => setSelectedRoleMenuCodes([])}
                          >
                            {copy.menus.clearAllMenus}
                          </Button>
                        </div>
                      ) : null}
                    </div>
                    <div className="max-h-64 space-y-1 overflow-y-auto rounded-lg border border-border/80 bg-muted/15 p-2">
                      {flatMenuOptions.length > 0 ? (
                        flatMenuOptions.map(({ item, depth }) => {
                          const checked = selectedRoleMenuCodes.includes(item.code)
                          const checkboxId = `role-menu-${item.code}`
                          return (
                            <label
                              key={item.code}
                              htmlFor={checkboxId}
                              style={{ paddingLeft: `${0.5 + depth * 1.25}rem` }}
                              className="flex cursor-pointer items-center justify-between gap-2 rounded-md py-1.5 pr-2 text-sm transition-colors hover:bg-muted/50"
                            >
                              <div className="flex min-w-0 items-center gap-2.5">
                                <Checkbox
                                  id={checkboxId}
                                  checked={checked}
                                  onCheckedChange={(val) => toggleRoleMenuCode(item.code, val === true)}
                                />
                                <span className="truncate font-medium text-foreground">{item.label}</span>
                              </div>
                              <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
                                {item.code}
                              </span>
                            </label>
                          )
                        })
                      ) : (
                        <p className="px-2 py-4 text-center text-xs text-muted-foreground">
                          {copy.menus.noMenusToAssign}
                        </p>
                      )}
                    </div>
                  </div>
                  <Button type="submit" variant="outline" className="w-full" disabled={flatMenuOptions.length === 0}>
                    {copy.menus.roleMenuSubmit}
                  </Button>
                </form>
                <div className="space-y-2 pt-2">
                  {flatMenuOptions.map(({ item: m, depth }) => (
                    <div
                      key={m.id}
                      style={{ marginLeft: `${depth * 1}rem` }}
                      className="flex items-center justify-between gap-2 rounded-md border border-border/70 px-3 py-2"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">{m.label} <span className="text-muted-foreground font-normal">({m.code})</span></p>
                        <p className="text-xs text-muted-foreground truncate">{m.path}{m.children?.length ? ` · ${copy.menus.submenuCount(m.children.length)}` : ''}</p>
                      </div>
                      <div className="flex gap-1 shrink-0">
                        <Button size="sm" variant="outline" onClick={() => onEditMenu(m)}>{copy.menus.editButton}</Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                          onClick={() => setConfirmTarget({ type: 'menu', item: m })}
                        >
                          {copy.menus.deleteButton}
                        </Button>
                      </div>
                    </div>
                  ))}
                  {menus.length === 0 ? <p className="text-sm text-muted-foreground">{copy.menus.emptyList}</p> : null}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="audit">
            <Card className="border-border/80 shadow-sm">
              <CardHeader>
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <CardTitle className="text-lg">{copy.audit.title}</CardTitle>
                    <CardDescription>
                      {copy.audit.description}
                    </CardDescription>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => void loadAuditLogs(auditPage)} disabled={loadingAudit}>
                    {loadingAudit ? copy.audit.loading : copy.audit.reload}
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{copy.audit.columns.time}</TableHead>
                        <TableHead>{copy.audit.columns.userId}</TableHead>
                        <TableHead>{copy.audit.columns.event}</TableHead>
                        <TableHead>{copy.audit.columns.ip}</TableHead>
                        <TableHead>{copy.audit.columns.userAgent}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {loadingAudit ? (
                        Array.from({ length: 4 }).map((_, i) => (
                          <TableRow key={`audit-skel-${i}`}>
                            <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                            <TableCell><Skeleton className="h-4 w-10" /></TableCell>
                            <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                            <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                            <TableCell><Skeleton className="h-4 w-44" /></TableCell>
                          </TableRow>
                        ))
                      ) : auditLogs.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={5} className="py-8 text-center text-sm text-muted-foreground">
                            {copy.audit.emptyList}
                          </TableCell>
                        </TableRow>
                      ) : (
                        auditLogs.map((log) => (
                          <TableRow key={log.id}>
                            <TableCell className="text-xs tabular-nums text-muted-foreground">{log.created_at}</TableCell>
                            <TableCell className="tabular-nums">{log.user_id ?? '—'}</TableCell>
                            <TableCell>
                              <Badge variant="outline">{log.event_type}</Badge>
                            </TableCell>
                            <TableCell className="font-mono text-xs">{log.ip_address || '—'}</TableCell>
                            <TableCell className="max-w-xs truncate text-xs text-muted-foreground">
                              {log.user_agent || '—'}
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
                <TablePagination
                  page={auditPage}
                  pageSize={PAGE_SIZE}
                  totalItems={auditTotal}
                  onPageChange={(nextPage) => void loadAuditLogs(nextPage)}
                  summaryLabel={copy.pagination.summary}
                  previousLabel={copy.pagination.previous}
                  nextLabel={copy.pagination.next}
                />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      <ConfirmDialog
        open={!!confirmTarget}
        onOpenChange={(open) => {
          if (!open) setConfirmTarget(null)
        }}
        title={
          confirmTarget?.type === 'user'
            ? copy.confirmDialog.deleteUserTitle
            : copy.confirmDialog.deleteMenuTitle
        }
        description={
          confirmTarget?.type === 'user'
            ? copy.confirmDialog.deleteUserDescription(confirmTarget.item.username)
            : confirmTarget?.type === 'menu'
              ? copy.confirmDialog.deleteMenuDescription(
                  confirmTarget.item.label,
                  confirmTarget.item.code
                )
              : null
        }
        cancelLabel={copy.confirmDialog.cancel}
        confirmLabel={copy.confirmDialog.confirm}
        loadingLabel={copy.confirmDialog.confirming}
        isLoading={isDeletingTarget}
        onConfirm={onConfirmDelete}
      />
    </AppShell>
  )
}
