"use client"

import Link from "next/link"
import { AuthFeedback } from "@/components/auth/auth-feedback"
import { AuthShell } from "@/components/auth/auth-shell"
import { Field } from "@/components/auth/field"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { LottiePlayer } from "@/components/ui/lottie-player"
import { useForgotPasswordForm } from "@/hooks/use-forgot-password-form"
import { successCheckAnimation } from "@/lib/lottie/success-check"
import { t } from "@/lib/locales"

const copy = t.auth

export default function ForgotPasswordPage() {
  const {
    step,
    isLoading,
    error,
    fieldErrors,
    identifier,
    setIdentifier,
    channel,
    setChannel,
    resetToken,
    setResetToken,
    issuedToken,
    expiresAt,
    success,
    onRequest,
    onConfirm,
    backToRequest,
  } = useForgotPasswordForm()
  const showDevToken = process.env.NODE_ENV !== "production" && !!issuedToken

  return (
    <AuthShell
      eyebrow={copy.forgotPassword.eyebrow}
      title={step === "request" ? copy.forgotPassword.requestTitle : copy.forgotPassword.confirmTitle}
      description={step === "request" ? copy.forgotPassword.requestDescription : copy.forgotPassword.confirmDescription}
      footer={
        <p className="text-sm text-muted-foreground">
          {copy.forgotPassword.rememberPassword}{" "}
          <Link href="/login" className="font-medium text-primary hover:underline">
            {copy.common.backToLogin}
          </Link>
        </p>
      }
    >
      {success ? (
        <div className="space-y-5">
          <div className="flex items-center gap-3 rounded-xl border border-success-border bg-success px-4 py-3 text-success-foreground">
            <LottiePlayer animationData={successCheckAnimation} className="size-10" />
            <div className="min-w-0 text-sm">
              <p className="font-medium">{copy.forgotPassword.successTitle}</p>
              <p className="mt-0.5 leading-6">
                {success} {copy.forgotPassword.successFollowUp}
              </p>
            </div>
          </div>
          <Button asChild size="lg" className="w-full">
            <Link href="/login">{copy.common.toLogin}</Link>
          </Button>
        </div>
      ) : step === "request" ? (
        <form onSubmit={onRequest} className="space-y-5" noValidate>
          {error ? <AuthFeedback variant="error">{error}</AuthFeedback> : null}

          <Field label={copy.common.emailOrUsername} htmlFor="identifier" error={fieldErrors.identifier}>
            <Input
              id="identifier"
              name="identifier"
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              autoComplete="username"
              placeholder={copy.common.emailOrUsernamePlaceholder}
              aria-invalid={!!fieldErrors.identifier}
              aria-describedby={fieldErrors.identifier ? "identifier-error" : undefined}
              className="h-10"
            />
          </Field>

          <Field label={copy.forgotPassword.channelLabel} htmlFor="channel" hint={copy.forgotPassword.channelHint}>
            <select
              id="channel"
              name="channel"
              value={channel}
              onChange={(e) => setChannel(e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="email">{copy.forgotPassword.channels.email}</option>
              <option value="sms">{copy.forgotPassword.channels.sms}</option>
              <option value="whatsapp">{copy.forgotPassword.channels.whatsapp}</option>
            </select>
          </Field>

          <Button type="submit" size="lg" className="w-full" disabled={isLoading}>
            {isLoading ? copy.forgotPassword.requesting : copy.forgotPassword.requestSubmit}
          </Button>
        </form>
      ) : (
        <form onSubmit={onConfirm} className="space-y-5" noValidate>
          {error ? <AuthFeedback variant="error">{error}</AuthFeedback> : null}
          {showDevToken ? (
            <AuthFeedback variant="info" title={copy.forgotPassword.tokenIssuedTitle}>
              <p>{copy.forgotPassword.tokenIssuedMessage}</p>
              <code className="mt-2 block break-all rounded-lg border border-border/80 bg-background px-3 py-2 text-xs text-foreground">
                {issuedToken}
              </code>
              {expiresAt ? <p className="mt-2 text-xs text-muted-foreground">{copy.forgotPassword.tokenExpires(expiresAt)}</p> : null}
            </AuthFeedback>
          ) : (
            <AuthFeedback variant="info" title={copy.forgotPassword.tokenSentTitle}>
              <p>{copy.forgotPassword.tokenSentMessage}</p>
              {expiresAt ? <p className="mt-2 text-xs text-muted-foreground">{copy.forgotPassword.tokenExpires(expiresAt)}</p> : null}
            </AuthFeedback>
          )}

          <Field label={copy.forgotPassword.resetTokenLabel} htmlFor="token" error={fieldErrors.token}>
            <Input
              id="token"
              name="token"
              type="text"
              value={resetToken}
              onChange={(e) => setResetToken(e.target.value)}
              placeholder={copy.forgotPassword.resetTokenPlaceholder}
              className="h-10 font-mono text-[13px]"
              aria-invalid={!!fieldErrors.token}
              aria-describedby={fieldErrors.token ? "token-error" : undefined}
              autoComplete="one-time-code"
            />
          </Field>

          <Field
            label={copy.common.newPassword}
            htmlFor="newPassword"
            error={fieldErrors.new_password}
            hint={!fieldErrors.new_password ? copy.register.passwordHint : undefined}
          >
            <Input
              id="newPassword"
              name="newPassword"
              type="password"
              autoComplete="new-password"
              placeholder={copy.common.newPasswordPlaceholder}
              className="h-10"
              aria-invalid={!!fieldErrors.new_password}
              aria-describedby={fieldErrors.new_password ? "newPassword-error" : "newPassword-hint"}
            />
          </Field>

          <Field label={copy.common.confirmNewPassword} htmlFor="confirmPassword" error={fieldErrors.confirmPassword}>
            <Input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              placeholder={copy.common.confirmNewPasswordPlaceholder}
              className="h-10"
              aria-invalid={!!fieldErrors.confirmPassword}
              aria-describedby={fieldErrors.confirmPassword ? "confirmPassword-error" : undefined}
            />
          </Field>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Button type="button" variant="outline" size="lg" className="sm:w-auto" onClick={backToRequest}>
              {copy.forgotPassword.back}
            </Button>
            <Button type="submit" size="lg" className="flex-1" disabled={isLoading}>
              {isLoading ? copy.forgotPassword.confirming : copy.forgotPassword.confirmSubmit}
            </Button>
          </div>
        </form>
      )}
    </AuthShell>
  )
}
