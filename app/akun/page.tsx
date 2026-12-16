"use client"

import { SessionsCard } from "@/components/account/sessions-card"
import { AuthFeedback } from "@/components/auth/auth-feedback"
import { Field } from "@/components/auth/field"
import { AppShell } from "@/components/layout/app-shell"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { useChangePasswordForm } from "@/hooks/use-change-password-form"
import { usePermissions } from "@/hooks/use-permissions"
import { useSessionGuard } from "@/hooks/use-session-guard"
import { t } from "@/lib/locales"

const copy = t.auth

export default function AccountPage() {
  const { session, isChecking } = useSessionGuard()
  const { permissions, error: permError, isLoading: loadingPerms, load: loadPermissions } = usePermissions(session?.userId)
  const { isSaving, error: pwError, fieldErrors: pwFieldErrors, success: pwSuccess, onSubmit: onChangePassword } =
    useChangePasswordForm(session?.userId)

  if (isChecking || !session) {
    return (
      <AppShell title={copy.account.settings} description={copy.account.description}>
        <div className="px-4 lg:px-6">
          <Card className="max-w-sm border-border/80">
            <CardHeader>
              <CardTitle>{copy.account.loading}</CardTitle>
              <CardDescription>{copy.brand.name}</CardDescription>
            </CardHeader>
          </Card>
        </div>
      </AppShell>
    )
  }

  return (
    <AppShell title={copy.account.settings} description={copy.account.description}>
      <div className="flex flex-col gap-6 px-4 lg:px-6">
        <div className="space-y-1">
          <p className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">{copy.account.eyebrow}</p>
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">{copy.account.title}</h2>
          <p className="max-w-2xl text-sm leading-6 text-muted-foreground">{copy.account.description}</p>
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
                  <span className="font-medium text-foreground">{session.fullName || "—"}</span>
                  <span className="text-muted-foreground">{copy.account.username}</span>
                  <span className="text-foreground">{session.username || "—"}</span>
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
                    {loadingPerms
                      ? copy.account.loadingPermissions
                      : permissions
                        ? copy.account.reloadPermissions
                        : copy.account.loadPermissions}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {permError ? <AuthFeedback variant="error">{permError}</AuthFeedback> : null}
                {permissions ? (
                  permissions.length > 0 ? (
                    <ul className="grid gap-2 sm:grid-cols-2">
                      {permissions.map((p) => (
                        <li
                          key={p}
                          className="rounded-lg border border-border/70 bg-muted/30 px-3 py-2 text-sm text-foreground"
                        >
                          {p}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-muted-foreground">{copy.account.noPermissions}</p>
                  )
                ) : !permError ? (
                  <p className="text-sm text-muted-foreground">{copy.account.permissionsPrompt}</p>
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

                <div className="flex items-center justify-end gap-3 pt-1">
                  <Button type="submit" disabled={isSaving}>
                    {isSaving ? copy.account.changingPassword : copy.account.changePasswordSubmit}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <SessionsCard />
        </div>
      </div>
    </AppShell>
  )
}
