'use client'

import { useCallback, useEffect, useState } from 'react'
import { AuthFeedback } from '@/components/auth/auth-feedback'
import { Field } from '@/components/auth/field'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { AppShell } from '@/components/layout/app-shell'
import { useSessionGuard } from '@/hooks/use-session-guard'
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
import { toast, toastApiError } from '@/lib/toast'

const AVAILABLE_ROLES = [
  'ADMIN',
  'OPERATOR',
  'TEACHER',
  'HOMEROOM_TEACHER',
  'STUDENT',
  'GUARDIAN',
  'APPLICANT',
]

export default function AdminIamPage() {
  const { session, isChecking } = useSessionGuard()

  // Assign Role state
  const [targetUserId, setTargetUserId] = useState('')
  const [roleCode, setRoleCode] = useState('OPERATOR')
  const [assignError, setAssignError] = useState<string | null>(null)
  const [assignSuccess, setAssignSuccess] = useState<string | null>(null)
  const [isAssigning, setIsAssigning] = useState(false)

  // Users tab state
  const [users, setUsers] = useState<AdminUserItem[]>([])
  const [userSearch, setUserSearch] = useState('')
  const [loadingUsers, setLoadingUsers] = useState(false)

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
  const [menuGroup, setMenuGroup] = useState('Umum')
  const [menuParentId, setMenuParentId] = useState('')
  const [editingMenuId, setEditingMenuId] = useState<number | null>(null)
  const [roleMenuTarget, setRoleMenuTarget] = useState('OPERATOR')
  const [roleMenuCodes, setRoleMenuCodes] = useState('dashboard,account')

  // Audit logs tab state
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([])
  const [loadingAudit, setLoadingAudit] = useState(false)

  const loadUsers = useCallback(async (search?: string) => {
    setLoadingUsers(true)
    try {
      const data = await authApi.users({ search: search?.trim() || undefined })
      setUsers(data)
    } catch (err) {
      toastApiError(err, 'Gagal memuat daftar user')
    } finally {
      setLoadingUsers(false)
    }
  }, [])

  const loadMenus = useCallback(async () => {
    try {
      const res = await authApi.listMenus({ tree: true })
      setMenus(res)
      invalidateMenusCache()
    } catch (err) {
      toastApiError(err, 'Gagal memuat menu')
    }
  }, [])

  const loadAuditLogs = useCallback(async () => {
    setLoadingAudit(true)
    try {
      const data = await authApi.auditLogs({ limit: 50 })
      setAuditLogs(data)
    } catch (err) {
      toastApiError(err, 'Gagal memuat audit log')
    } finally {
      setLoadingAudit(false)
    }
  }, [])

  useEffect(() => {
    if (!session) return
    let active = true
    Promise.all([
      authApi.users(),
      authApi.roles(),
      authApi.permissionsCatalog(),
      authApi.listMenus({ tree: true }),
      authApi.auditLogs({ limit: 50 }),
    ])
      .then(([u, r, p, m, a]) => {
        if (!active) return
        setUsers(u)
        setRoles(r)
        setPermissions(p)
        if (r.length > 0) setSelectedRoleId((prev) => prev || String(r[0].id))
        setMenus(m)
        setAuditLogs(a)
      })
      .catch((err) => {
        if (active) toastApiError(err, 'Gagal memuat data IAM')
      })
    return () => {
      active = false
    }
  }, [session])

  if (isChecking || !session) {
    return (
      <AppShell title="Kelola Role & IAM" description="Memeriksa sesi pengguna">
        <div className="px-4 lg:px-6">
          <Card className="w-full max-w-sm border-border/80">
            <CardHeader>
              <CardTitle>Memeriksa sesi...</CardTitle>
              <CardDescription>AlurDidik</CardDescription>
            </CardHeader>
          </Card>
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
      setAssignError('User ID harus berupa angka positif.')
      return
    }
    setIsAssigning(true)
    try {
      const res = await authApi.assignRole({
        user_id: parsedId,
        role_code: roleCode,
        assigned_by: session.userId,
      })
      setAssignSuccess(`${res.message} (User #${parsedId} -> ${roleCode})`)
      setTargetUserId('')
      toast({ variant: 'success', title: 'Role ditetapkan' })
    } catch (err) {
      setAssignError(getErrorMessage(err))
      toastApiError(err, 'Gagal menetapkan role')
    } finally {
      setIsAssigning(false)
    }
  }

  const onToggleUserStatus = async (u: AdminUserItem, patch: { is_active?: boolean; unlock?: boolean }) => {
    try {
      await authApi.updateUserStatus(u.id, patch)
      toast({ variant: 'success', title: `Status user @${u.username} diperbarui` })
      await loadUsers(userSearch)
    } catch (err) {
      toastApiError(err, 'Gagal memperbarui status user')
    }
  }

  const onDeleteUser = async (u: AdminUserItem) => {
    try {
      await authApi.deleteUser(u.id)
      toast({ variant: 'success', title: `User @${u.username} dihapus (soft delete)` })
      await loadUsers(userSearch)
    } catch (err) {
      toastApiError(err, 'Gagal menghapus user')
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
      toast({ variant: 'success', title: 'Permission role diperbarui' })
    } catch (err) {
      toastApiError(err, 'Gagal memperbarui permission role')
    }
  }

  const resetMenuForm = () => {
    setEditingMenuId(null)
    setMenuCode('')
    setMenuLabel('')
    setMenuPath('')
    setMenuGroup('Umum')
    setMenuParentId('')
  }

  const onUpsertMenu = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!menuLabel.trim() || !menuPath.trim() || (!editingMenuId && !menuCode.trim())) {
      toast({ variant: 'destructive', title: 'Code (baru), label, dan path menu wajib diisi' })
      return
    }
    const parentId = menuParentId.trim() ? Number(menuParentId) : null
    if (menuParentId.trim() && (!Number.isInteger(parentId) || (parentId as number) <= 0)) {
      toast({ variant: 'destructive', title: 'Parent ID harus angka positif' })
      return
    }
    try {
      if (editingMenuId) {
        await authApi.updateMenu(editingMenuId, {
          label: menuLabel.trim(),
          path: menuPath.trim(),
          group: menuGroup.trim() || 'Umum',
          parent_id: parentId,
          clear_parent: parentId === null,
        })
        toast({ variant: 'success', title: `Menu #${editingMenuId} diperbarui` })
      } else {
        await authApi.upsertMenu({
          code: menuCode.trim(),
          label: menuLabel.trim(),
          path: menuPath.trim(),
          group: menuGroup.trim() || 'Umum',
          parent_id: parentId,
        })
        toast({ variant: 'success', title: `Menu ${menuCode.trim()} disimpan` })
      }
      resetMenuForm()
      await loadMenus()
    } catch (err) {
      toastApiError(err, 'Gagal menyimpan menu')
    }
  }

  const onEditMenu = (m: MenuItem) => {
    setEditingMenuId(m.id)
    setMenuCode(m.code)
    setMenuLabel(m.label)
    setMenuPath(m.path)
    setMenuGroup(m.group || 'Umum')
    setMenuParentId(m.parent_id ? String(m.parent_id) : '')
  }

  const onDeleteMenu = async (m: MenuItem) => {
    try {
      await authApi.deleteMenu(m.id)
      toast({ variant: 'success', title: `Menu ${m.code} dihapus` })
      if (editingMenuId === m.id) resetMenuForm()
      await loadMenus()
    } catch (err) {
      toastApiError(err, 'Gagal menghapus menu')
    }
  }

  const onAssignRoleMenus = async (e: React.FormEvent) => {
    e.preventDefault()
    const codes = roleMenuCodes
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
    try {
      await authApi.assignRoleMenus({ role_code: roleMenuTarget, menu_codes: codes })
      toast({ variant: 'success', title: `Menu untuk role ${roleMenuTarget} diperbarui` })
      await loadMenus()
    } catch (err) {
      toastApiError(err, 'Gagal memperbarui menu role')
    }
  }

  return (
    <AppShell title="Kelola Role & IAM" description="Kelola role, permission, menu, dan audit akses pengguna">
      <div className="px-4 lg:px-6">
        <div className="mb-4 space-y-1">
          <p className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">Administrasi</p>
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">Konsol Manajemen Akses &amp; Menu</h2>
          <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
            Atur role, permission, menu navigasi, dan pantau audit log keamanan.
          </p>
        </div>
        <Tabs defaultValue="roles">
          <TabsList>
            <TabsTrigger value="roles">Role &amp; Permission</TabsTrigger>
            <TabsTrigger value="users">Pengguna</TabsTrigger>
            <TabsTrigger value="menus">Menu</TabsTrigger>
            <TabsTrigger value="audit">Audit Log</TabsTrigger>
          </TabsList>

          <TabsContent value="roles" className="grid gap-6 lg:grid-cols-2">
            <Card className="border-border/80 shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg">Tetapkan Role ke Pengguna</CardTitle>
                <CardDescription>
                  <code>POST /api/v1/auth/roles/assign</code>
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={onAssignRole} className="space-y-4" noValidate>
                  {assignError ? <AuthFeedback variant="error">{assignError}</AuthFeedback> : null}
                  {assignSuccess ? <AuthFeedback variant="success">{assignSuccess}</AuthFeedback> : null}
                  <Field label="User ID Target" htmlFor="targetUserId">
                    <Input
                      id="targetUserId"
                      type="number"
                      min={1}
                      value={targetUserId}
                      onChange={(e) => setTargetUserId(e.target.value)}
                      placeholder="Contoh: 12"
                    />
                  </Field>
                  <Field label="Role" htmlFor="roleCode">
                    <select
                      id="roleCode"
                      value={roleCode}
                      onChange={(e) => setRoleCode(e.target.value)}
                      className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm"
                    >
                      {AVAILABLE_ROLES.map((code) => (
                        <option key={code} value={code}>
                          {code}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Button type="submit" className="w-full" disabled={isAssigning}>
                    {isAssigning ? 'Menetapkan...' : 'Tetapkan Role'}
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card className="border-border/80 shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg">Atur Permission Role</CardTitle>
                <CardDescription>
                  <code>POST /api/v1/auth/roles/&#123;id&#125;/permissions</code> ({roles.length} role, {permissions.length} permission)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={onAssignRolePerms} className="space-y-4">
                  <Field label="Pilih Role" htmlFor="permRoleId">
                    <select
                      id="permRoleId"
                      value={selectedRoleId}
                      onChange={(e) => setSelectedRoleId(e.target.value)}
                      className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm"
                    >
                      {roles.map((r) => (
                        <option key={r.id} value={String(r.id)}>
                          {r.code} — {r.name}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field
                    label="Permission Codes (pisahkan dengan koma)"
                    htmlFor="permCodes"
                  >
                    <Input
                      id="permCodes"
                      value={permCodesInput}
                      onChange={(e) => setPermCodesInput(e.target.value)}
                      placeholder="contoh: users.read,admissions.verify"
                    />
                  </Field>
                  <Button type="submit" variant="outline" className="w-full">
                    Simpan Permission Role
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
                    <CardTitle className="text-lg">Daftar Pengguna</CardTitle>
                    <CardDescription>
                      <code>GET /api/v1/auth/users</code>
                    </CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Input
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      placeholder="Cari username / nama..."
                      className="h-9 w-56"
                    />
                    <Button variant="outline" size="sm" onClick={() => loadUsers(userSearch)} disabled={loadingUsers}>
                      Cari
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>ID</TableHead>
                      <TableHead>Username</TableHead>
                      <TableHead>Nama</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.map((u) => (
                      <TableRow key={u.id}>
                        <TableCell>{u.id}</TableCell>
                        <TableCell className="font-mono text-xs">{u.username}</TableCell>
                        <TableCell>{u.full_name}</TableCell>
                        <TableCell className="space-x-1">
                          <Badge variant={u.is_active ? 'default' : 'secondary'}>
                            {u.is_active ? 'Aktif' : 'Nonaktif'}
                          </Badge>
                          {u.locked_until ? <Badge variant="destructive">Terkunci</Badge> : null}
                        </TableCell>
                        <TableCell className="flex flex-wrap gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => onToggleUserStatus(u, { is_active: !u.is_active })}
                          >
                            {u.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                          </Button>
                          {u.locked_until ? (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => onToggleUserStatus(u, { unlock: true })}
                            >
                              Buka Kunci
                            </Button>
                          ) : null}
                          <Button size="sm" variant="destructive" onClick={() => onDeleteUser(u)}>
                            Hapus
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="menus" className="grid gap-6 lg:grid-cols-2">
            <Card className="border-border/80 shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg">{editingMenuId ? `Ubah Menu #${editingMenuId}` : 'Tambah / Ubah Menu'}</CardTitle>
                <CardDescription>
                  <code>{editingMenuId ? 'PATCH /api/v1/auth/menus/{id}' : 'POST /api/v1/auth/menus'}</code> (Admin only)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={onUpsertMenu} className="space-y-3">
                  <Field label="Code" htmlFor="menuCode">
                    <Input id="menuCode" value={menuCode} onChange={(e) => setMenuCode(e.target.value)} placeholder="ppdb" disabled={!!editingMenuId} />
                  </Field>
                  <Field label="Label" htmlFor="menuLabel">
                    <Input id="menuLabel" value={menuLabel} onChange={(e) => setMenuLabel(e.target.value)} placeholder="Penerimaan Siswa" />
                  </Field>
                  <Field label="Path" htmlFor="menuPath">
                    <Input id="menuPath" value={menuPath} onChange={(e) => setMenuPath(e.target.value)} placeholder="/ppdb" />
                  </Field>
                  <Field label="Group" htmlFor="menuGroup">
                    <Input id="menuGroup" value={menuGroup} onChange={(e) => setMenuGroup(e.target.value)} placeholder="Akademik" />
                  </Field>
                  <Field label="Parent ID (opsional)" htmlFor="menuParentId">
                    <Input id="menuParentId" type="number" min={1} value={menuParentId} onChange={(e) => setMenuParentId(e.target.value)} placeholder="Kosongkan untuk menu root" />
                  </Field>
                  <div className="flex gap-2">
                    <Button type="submit" className="flex-1">{editingMenuId ? 'Perbarui Menu' : 'Simpan Menu'}</Button>
                    {editingMenuId ? <Button type="button" variant="ghost" onClick={resetMenuForm}>Batal</Button> : null}
                  </div>
                </form>
              </CardContent>
            </Card>

            <Card className="border-border/80 shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg">Menu per Role ({menus.length} root)</CardTitle>
                <CardDescription>
                  <code>POST /api/v1/auth/roles/menus</code>
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <form onSubmit={onAssignRoleMenus} className="space-y-3">
                  <Field label="Role" htmlFor="roleMenuTarget">
                    <select
                      id="roleMenuTarget"
                      value={roleMenuTarget}
                      onChange={(e) => setRoleMenuTarget(e.target.value)}
                      className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm"
                    >
                      {AVAILABLE_ROLES.map((code) => (
                        <option key={code} value={code}>
                          {code}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Menu Codes (pisahkan dengan koma)" htmlFor="roleMenuCodes">
                    <Input
                      id="roleMenuCodes"
                      value={roleMenuCodes}
                      onChange={(e) => setRoleMenuCodes(e.target.value)}
                    />
                  </Field>
                  <Button type="submit" variant="outline" className="w-full">
                    Simpan Menu Role
                  </Button>
                </form>
                <div className="space-y-2 pt-2">
                  {menus.map((m) => (
                    <div key={m.id} className="flex items-center justify-between gap-2 rounded-md border border-border/70 px-3 py-2">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">{m.label} <span className="text-muted-foreground font-normal">({m.code})</span></p>
                        <p className="text-xs text-muted-foreground truncate">{m.path}{m.children?.length ? ` · ${m.children.length} submenu` : ''}</p>
                      </div>
                      <div className="flex gap-1 shrink-0">
                        <Button size="sm" variant="outline" onClick={() => onEditMenu(m)}>Edit</Button>
                        <Button size="sm" variant="destructive" onClick={() => onDeleteMenu(m)}>Hapus</Button>
                      </div>
                    </div>
                  ))}
                  {menus.length === 0 ? <p className="text-sm text-muted-foreground">Belum ada menu.</p> : null}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="audit">
            <Card className="border-border/80 shadow-sm">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">Audit Log Keamanan</CardTitle>
                    <CardDescription>
                      <code>GET /api/v1/auth/audit-logs</code>
                    </CardDescription>
                  </div>
                  <Button variant="outline" size="sm" onClick={loadAuditLogs} disabled={loadingAudit}>
                    {loadingAudit ? 'Memuat...' : 'Muat Ulang'}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Waktu</TableHead>
                      <TableHead>User ID</TableHead>
                      <TableHead>Event</TableHead>
                      <TableHead>IP</TableHead>
                      <TableHead>User Agent</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {auditLogs.map((log) => (
                      <TableRow key={log.id}>
                        <TableCell className="text-xs text-muted-foreground">{log.created_at}</TableCell>
                        <TableCell>{log.user_id ?? '—'}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{log.event_type}</Badge>
                        </TableCell>
                        <TableCell className="font-mono text-xs">{log.ip_address || '—'}</TableCell>
                        <TableCell className="max-w-xs truncate text-xs text-muted-foreground">
                          {log.user_agent || '—'}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AppShell>
  )
}
