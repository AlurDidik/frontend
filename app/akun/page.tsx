"use client"

import { IconKey, IconShield, IconUser } from "@tabler/icons-react"

import { SessionsCard } from "@/components/account/sessions-card"
import { AuthFeedback } from "@/components/auth/auth-feedback"
import { Field } from "@/components/auth/field"
import { AppShell } from "@/components/layout/app-shell"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { useChangePasswordForm } from "@/hooks/use-change-password-form"
import { usePermissions } from "@/hooks/use-permissions"
import { useSessionGuard } from "@/hooks/use-session-guard"
import { t } from "@/lib/locales"

const copy = t.auth

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "U"
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase()
}

function InfoRow({ label, value, mono }: { label: string; value: React.ReactNode; mono?: boolean }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className={`text-right text-sm text-foreground ${mono ? "font-mono text-[13px]" : "font-medium"}`}>{value}</dd>
    </div>
  )
}

export default function AccountPage() {
  const { session, isChecking } = useSessionGuard()
  const { permissions, error: permError, isLoading: loadingPerms, load: loadPermissions } = usePermissions(session?.userId)
  const { isSaving, error: pwError, fieldErrors: pwFieldErrors, success: pwSuccess, onSubmit: onChangePassword } =
    useChangePasswordForm(session?.userId)

  if (isChecking || !session) {
    return (
      <AppShell title={copy.account.settings} description={copy.account.description}>
        <div className="px-4 lg:px-6">
          <Card className="max-w-md border-border/80">
            <CardHeader>
              <CardTitle className="text-base">{copy.account.loading}</CardTitle>
              <CardDescription>{copy.brand.name}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-5/6" />
              <Skeleton className="h-10 w-2/3" />
            </CardContent>
          </Card>
        </div>
      </AppShell>
    )
  }

  const displayName = session.fullName || session.username || copy.account.defaultDisplayName

  return (
    <AppShell title={copy.account.settings} description={copy.account.description}>
      <div className="flex flex-col gap-5 px-4 lg:px-6">
        <Card className="border-border/80 shadow-sm">
          <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div className="flex items-center gap-4 min-w-0">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary ring-1 ring-primary/15">
                {initials(displayName)}
              </div>
              <div className="min-w-0">
                <p className="truncate text-lg font-semibold tracking-tight text-foreground">{displayName}</p>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5 min-w-0">
                    <IconUser className="size-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{session.username || "—"}</span>
                  </span>
                  <span className="hidden text-muted-foreground/40 sm:inline">•</span>
                  <span className="inline-flex items-center gap-1.5">
                    <IconShield className="size-3.5 shrink-0" aria-hidden="true" />
                    <span>{copy.account.roleCount(session.roleCodes.length)}</span>
                  </span>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {session.roleCodes.length > 0 ? (
                session.roleCodes.map((r) => (
                  <Badge key={r} variant="secondary" className="font-medium">
                    {r}
                  </Badge>
                ))
              ) : (
                <Badge variant="outline" className="text-muted-foreground">
                  {copy.account.noRoles}
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
          <div className="space-y-5">
            <Card className="border-border/80 shadow-sm">
              <CardHeader className="border-b border-border/60 pb-4">
                <div className="space-y-1">
                  <CardTitle className="text-base font-semibold">{copy.account.profileTitle}</CardTitle>
                  <CardDescription>{copy.account.profileDescription}</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="pt-2">
                <dl className="divide-y divide-border/60">
                  <InfoRow label={copy.account.name} value={session.fullName || "—"} />
                  <InfoRow label={copy.account.username} value={session.username || "—"} />
                  <InfoRow label={copy.account.userId} value={session.userId} mono />
                </dl>
              </CardContent>
            </Card>

            <Card className="border-border/80 shadow-sm">
              <CardHeader className="border-b border-border/60 pb-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <CardTitle className="text-base font-semibold">{copy.account.permissionsTitle}</CardTitle>
                    <CardDescription>{copy.account.permissionsDescription}</CardDescription>
                  </div>
                  <Button variant="outline" size="sm" onClick={loadPermissions} disabled={loadingPerms} className="shrink-0">
                    {loadingPerms
                      ? copy.account.loadingPermissions
                      : permissions
                        ? copy.account.reloadPermissions
                        : copy.account.loadPermissions}
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="pt-4">
                {permError ? <AuthFeedback variant="error">{permError}</AuthFeedback> : null}
                {loadingPerms && !permissions ? (
                  <div className="grid gap-2 sm:grid-cols-2">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <Skeleton key={i} className="h-9 w-full rounded-lg" />
                    ))}
                  </div>
                ) : permissions ? (
                  permissions.length > 0 ? (
                    <div className="space-y-3">
                      <p className="text-xs text-muted-foreground">{copy.account.activePermissionCount(permissions.length)}</p>
                      <ul className="grid gap-2 sm:grid-cols-2">
                        {permissions.map((p) => (
                          <li
                            key={p}
                            className="rounded-lg border border-border/70 bg-muted/20 px-3 py-2 font-mono text-[12px] text-foreground/90"
                          >
                            {p}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : (
                    <div className="rounded-lg border border-dashed border-border/80 bg-muted/20 px-4 py-5">
                      <p className="text-sm font-medium text-foreground">{copy.account.noPermissions}</p>
                      <p className="mt-1 text-sm text-muted-foreground">{copy.account.noPermissionsHint}</p>
                    </div>
                  )
                ) : !permError ? (
                  <div className="rounded-lg border border-dashed border-border/80 bg-muted/20 px-4 py-5">
                    <p className="text-sm font-medium text-foreground">{copy.account.permissionsEmptyTitle}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{copy.account.permissionsPrompt}</p>
                  </div>
                ) : null}
              </CardContent>
            </Card>
          </div>

          <Card className="border-border/80 shadow-sm h-fit">
            <CardHeader className="border-b border-border/60 pb-4">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <IconKey className="size-4" aria-hidden="true" />
                </div>
                <div className="space-y-1">
                  <CardTitle className="text-base font-semibold">{copy.account.changePasswordTitle}</CardTitle>
                  <CardDescription>{copy.account.changePasswordDescription}</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-5">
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
                    aria-describedby={pwFieldErrors.current_password ? "currentPassword-error" : undefined}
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
                    aria-describedby={pwFieldErrors.new_password ? "newPassword-error" : "newPassword-hint"}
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
                    aria-describedby={pwFieldErrors.confirmPassword ? "confirmPassword-error" : undefined}
                  />
                </Field>

                <div className="flex items-center justify-between gap-3 border-t border-border/60 pt-4">
                  <p className="text-xs text-muted-foreground">{copy.account.passwordSafetyHint}</p>
                  <Button type="submit" disabled={isSaving} className="shrink-0">
                    {isSaving ? copy.account.changingPassword : copy.account.changePasswordSubmit}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        <SessionsCard />
      </div>
    </AppShell>
  )
}
