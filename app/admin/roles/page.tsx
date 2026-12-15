'use client'

import Link from 'next/link'
import { useState } from 'react'
import { AuthFeedback } from '@/components/auth/auth-feedback'
import { Field } from '@/components/auth/field'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { useLogout } from '@/hooks/use-logout'
import { useSessionGuard } from '@/hooks/use-session-guard'
import { authApi, getErrorMessage } from '@/lib/auth-api'
import { toastApiError } from '@/lib/toast'

const AVAILABLE_ROLES = [
  { code: 'ADMIN', label: 'ADMIN — Administrator' },
  { code: 'OPERATOR', label: 'OPERATOR — Academic Operator' },
  { code: 'TEACHER', label: 'TEACHER — Subject Teacher' },
  { code: 'HOMEROOM_TEACHER', label: 'HOMEROOM_TEACHER — Homeroom Teacher' },
  { code: 'STUDENT', label: 'STUDENT — Student' },
  { code: 'GUARDIAN', label: 'GUARDIAN — Parent / Guardian' },
  { code: 'APPLICANT', label: 'APPLICANT — PPDB Applicant' },
]

export default function AdminRolesPage() {
  const { session, isChecking } = useSessionGuard()
  const { logout, isLoggingOut } = useLogout(session?.userId)

  const [targetUserId, setTargetUserId] = useState('')
  const [roleCode, setRoleCode] = useState('OPERATOR')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  if (isChecking || !session) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-sm text-center border-border/80">
          <CardHeader>
            <CardTitle>Memeriksa Sesi...</CardTitle>
            <CardDescription>AlurDidik</CardDescription>
          </CardHeader>
        </Card>
      </div>
    )
  }

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)

    const parsedId = Number(targetUserId)
    if (!Number.isInteger(parsedId) || parsedId <= 0) {
      setError('User ID harus berupa angka positif.')
      return
    }

    setIsSubmitting(true)
    try {
      const res = await authApi.assignRole({
        user_id: parsedId,
        role_code: roleCode,
        assigned_by: session.userId,
      })
      setSuccess(`${res.message} (User #${parsedId} → ${roleCode})`)
      setTargetUserId('')
    } catch (err) {
      setError(getErrorMessage(err))
      toastApiError(err, 'Gagal menetapkan role')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_oklch(0.97_0.02_262.881),_var(--background)_45%)]">
      <header className="border-b border-border/70 bg-card/80 backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Badge>Admin IAM</Badge>
            <div>
              <p className="text-sm font-semibold text-foreground">Manajemen Role Pengguna</p>
              <p className="text-xs text-muted-foreground">AlurDidik</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="sm">
              <Link href="/akun">Akun</Link>
            </Button>
            <Button asChild variant="ghost" size="sm">
              <Link href="/dashboard">Dashboard</Link>
            </Button>
            <Button variant="outline" size="sm" onClick={logout} disabled={isLoggingOut}>
              {isLoggingOut ? 'Keluar...' : 'Keluar'}
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
        <Card className="border-border/80 shadow-sm">
          <CardHeader>
            <CardTitle className="text-xl">Tetapkan Role ke Pengguna</CardTitle>
            <CardDescription>
              Menambahkan role pada akun melalui endpoint <code>POST /api/v1/auth/roles/assign</code>.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={onSubmit} className="space-y-5" noValidate>
              {error ? <AuthFeedback variant="error">{error}</AuthFeedback> : null}
              {success ? (
                <AuthFeedback variant="success" title="Role berhasil ditetapkan">
                  {success}
                </AuthFeedback>
              ) : null}

              <Field
                label="User ID Target"
                htmlFor="targetUserId"
                hint="ID numerik user pada auth_schema.users"
              >
                <Input
                  id="targetUserId"
                  name="targetUserId"
                  type="number"
                  min={1}
                  value={targetUserId}
                  onChange={(e) => setTargetUserId(e.target.value)}
                  placeholder="Contoh: 12"
                  className="h-10"
                />
              </Field>

              <Field label="Role" htmlFor="roleCode">
                <select
                  id="roleCode"
                  name="roleCode"
                  value={roleCode}
                  onChange={(e) => setRoleCode(e.target.value)}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {AVAILABLE_ROLES.map((r) => (
                    <option key={r.code} value={r.code}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </Field>

              <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? 'Menetapkan role...' : 'Tetapkan Role'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
