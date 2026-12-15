'use client'

import Link from 'next/link'
import { AuthFeedback } from '@/components/auth/auth-feedback'
import { Field } from '@/components/auth/field'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { useChangePasswordForm } from '@/hooks/use-change-password-form'
import { useLogout } from '@/hooks/use-logout'
import { usePermissions } from '@/hooks/use-permissions'
import { useSessionGuard } from '@/hooks/use-session-guard'
import { t } from '@/lib/locales'

const copy = t.auth

export default function AccountPage() {
  const { session, isChecking } = useSessionGuard()
  const { logout, isLoggingOut } = useLogout(session?.userId)
  const { permissions, error: permError, isLoading: loadingPerms, load: loadPermissions } = usePermissions(session?.userId)
  const { isSaving, error: pwError, fieldErrors: pwFieldErrors, success: pwSuccess, onSubmit: onChangePassword } =
    useChangePasswordForm(session?.userId)

  if (isChecking || !session) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-sm text-center border-border/80">
          <CardHeader>
            <CardTitle>{copy.account.loading}</CardTitle>
            <CardDescription>{copy.brand.name}</CardDescription>
          </CardHeader>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_oklch(0.97_0.02_262.881),_var(--background)_45%)]">
      <header className="border-b border-border/70 bg-card/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link href="/dashboard" className="inline-flex items-center gap-3">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-xs font-semibold text-primary-foreground">
                AD
              </span>
              <div>
                <p className="text-sm font-semibold text-foreground">{copy.brand.name}</p>
                <p className="text-xs text-muted-foreground">{copy.account.settings}</p>
              </div>
            </Link>
          </div>
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="sm">
              <Link href="/admin/roles">Kelola Role</Link>
            </Button>
            <Button asChild variant="ghost" size="sm">
              <Link href="/dashboard">{copy.common.toDashboard}</Link>
            </Button>
            <Button variant="outline" size="sm" onClick={logout} disabled={isLoggingOut}>
              {isLoggingOut ? copy.common.loggingOut : copy.common.logout}
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="mb-8">
          <p className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">{copy.account.eyebrow}</p>
          <h1 className="mt-3 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            {copy.account.title}
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {copy.account.description}
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="space-y-6">
            <Card className="border-border/80 shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg">{copy.account.profileTitle}</CardTitle>
                <CardDescription>{copy.account.profileDescription}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-[110px_1fr] gap-2 text-sm">
                  <span className="text-muted-foreground">{copy.account.name}</span>
                  <span className="font-medium text-foreground">{session.fullName || '—'}</span>
                  <span className="text-muted-foreground">{copy.account.username}</span>
                  <span className="text-foreground">{session.username || '—'}</span>
                  <span className="text-muted-foreground">{copy.account.userId}</span>
                  <span className="font-mono text-[13px] text-foreground">{session.userId}</span>
                </div>
                <div>
                  <p className="mb-2 text-sm text-muted-foreground">{copy.account.roles}</p>
                  <div className="flex flex-wrap gap-2">
                    {session.roleCodes.length > 0 ? (
                      session.roleCodes.map((r) => (
                        <Badge key={r} variant="secondary" className="font-medium">
                          {r}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-sm text-muted-foreground">{copy.account.noRoles}</span>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/80 shadow-sm">
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <CardTitle className="text-lg">{copy.account.permissionsTitle}</CardTitle>
                    <CardDescription>{copy.account.permissionsDescription}</CardDescription>
                  </div>
                  <Button variant="outline" size="sm" onClick={loadPermissions} disabled={loadingPerms}>
                    {loadingPerms ? copy.account.loadingPermissions : permissions ? copy.account.reloadPermissions : copy.account.loadPermissions}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {permError ? <AuthFeedback variant="error">{permError}</AuthFeedback> : null}
                {permissions ? (
                  permissions.length > 0 ? (
                    <ul className="grid gap-2 sm:grid-cols-2">
                      {permissions.map((p) => (
                        <li key={p} className="rounded-lg border border-border/70 bg-muted/30 px-3 py-2 text-sm text-foreground">
                          {p}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-muted-foreground">{copy.account.noPermissions}</p>
                  )
                ) : !permError ? (
                  <p className="text-sm text-muted-foreground">
                    {copy.account.permissionsPrompt}
                  </p>
                ) : null}
              </CardContent>
            </Card>
          </div>

          <Card className="border-border/80 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">{copy.account.changePasswordTitle}</CardTitle>
              <CardDescription>{copy.account.changePasswordDescription}</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={onChangePassword} className="space-y-5" noValidate>
                {pwError ? <AuthFeedback variant="error">{pwError}</AuthFeedback> : null}
                {pwSuccess ? <AuthFeedback variant="success">{pwSuccess}</AuthFeedback> : null}

                <Field label={copy.common.currentPassword} htmlFor="currentPassword" error={pwFieldErrors.current_password}>
                  <Input
                    id="currentPassword"
                    name="currentPassword"
                    type="password"
                    autoComplete="current-password"
                    className="h-10"
                    aria-invalid={!!pwFieldErrors.current_password}
                    aria-describedby={pwFieldErrors.current_password ? 'currentPassword-error' : undefined}
                  />
                </Field>

                <Field
                  label={copy.common.newPassword}
                  htmlFor="newPassword"
                  error={pwFieldErrors.new_password}
                  hint={!pwFieldErrors.new_password ? copy.register.passwordHint : undefined}
                >
                  <Input
                    id="newPassword"
                    name="newPassword"
                    type="password"
                    autoComplete="new-password"
                    className="h-10"
                    aria-invalid={!!pwFieldErrors.new_password}
                    aria-describedby={pwFieldErrors.new_password ? 'newPassword-error' : 'newPassword-hint'}
                  />
                </Field>

                <Field label={copy.common.confirmNewPassword} htmlFor="confirmPassword" error={pwFieldErrors.confirmPassword}>
                  <Input
                    id="confirmPassword"
                    name="confirmPassword"
                    type="password"
                    autoComplete="new-password"
                    className="h-10"
                    aria-invalid={!!pwFieldErrors.confirmPassword}
                    aria-describedby={pwFieldErrors.confirmPassword ? 'confirmPassword-error' : undefined}
                  />
                </Field>

                <div className="flex items-center justify-end gap-3 pt-1">
                  <Button type="submit" disabled={isSaving}>
                    {isSaving ? copy.account.changingPassword : copy.account.changePasswordSubmit}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
