"use client"

import Link from "next/link"
import { AuthFeedback } from "@/components/auth/auth-feedback"
import { AuthShell } from "@/components/auth/auth-shell"
import { Field } from "@/components/auth/field"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { LottiePlayer } from "@/components/ui/lottie-player"
import { PasswordInput } from "@/components/ui/password-input"
import { useRegisterForm } from "@/hooks/use-register-form"
import { successCheckAnimation } from "@/lib/lottie/success-check"
import { t } from "@/lib/locales"

const copy = t.auth

export default function RegisterPage() {
  const { isLoading, formErrors, error, result, onSubmit } = useRegisterForm()
  const showDevToken = process.env.NODE_ENV !== "production" && !!result?.verification_token

  if (result) {
    return (
      <AuthShell
        eyebrow={copy.register.successEyebrow}
        title={copy.register.successTitle}
        description={copy.register.successDescription}
        footer={
          <p className="text-sm text-muted-foreground">
            {copy.register.alreadyVerified}{" "}
            <Link href="/login" className="font-medium text-primary hover:underline">
              {copy.common.toLoginAccount}
            </Link>
          </p>
        }
      >
        <div className="space-y-5">
          <div className="flex items-center gap-3 rounded-xl border border-success-border bg-success px-4 py-3 text-success-foreground">
            <LottiePlayer animationData={successCheckAnimation} className="size-10" />
            <div className="min-w-0 text-sm">
              <p className="font-medium">{copy.register.successMessageTitle}</p>
              <p className="mt-0.5 leading-6">
                {copy.register.successMessage(result.username, result.role_code)}
              </p>
            </div>
          </div>

          {showDevToken ? (
            <div className="rounded-xl border border-warning-border bg-warning p-4">
              <p className="text-sm font-medium text-warning-foreground">{copy.register.tokenTitle}</p>
              <p className="mt-1 text-sm leading-6 text-warning-foreground/90">{copy.register.tokenDescription}</p>
              <code className="mt-3 block break-all rounded-lg border border-warning-border bg-background px-3 py-2 text-xs text-foreground">
                {result.verification_token}
              </code>
            </div>
          ) : (
            <div className="rounded-xl border border-border bg-muted/30 p-4">
              <p className="text-sm font-medium text-foreground">{copy.register.verificationStepTitle}</p>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                {copy.register.verificationStepDescription}
              </p>
            </div>
          )}

          <div className="flex flex-col gap-3 sm:flex-row">
            <Button asChild className="flex-1" size="lg">
              <Link
                href={
                  showDevToken
                    ? `/verifikasi?token=${encodeURIComponent(result.verification_token)}`
                    : "/verifikasi"
                }
              >
                {copy.register.continueVerify}
              </Link>
            </Button>
            <Button asChild variant="outline" className="flex-1" size="lg">
              <Link href="/login">{copy.common.toLogin}</Link>
            </Button>
          </div>
        </div>
      </AuthShell>
    )
  }

  return (
    <AuthShell
      eyebrow={copy.register.eyebrow}
      title={copy.register.title}
      description={copy.register.description}
      footer={
        <p className="text-sm text-muted-foreground">
          {copy.register.hasAccount}{" "}
          <Link href="/login" className="font-medium text-primary hover:underline">
            {copy.register.loginLink}
          </Link>
        </p>
      }
    >
      <form onSubmit={onSubmit} className="space-y-5" noValidate>
        {error ? <AuthFeedback variant="error">{error}</AuthFeedback> : null}

        <Field label={copy.register.fullName} htmlFor="fullName" error={formErrors.full_name}>
          <Input
            id="fullName"
            name="fullName"
            type="text"
            autoComplete="name"
            placeholder={copy.register.fullNamePlaceholder}
            aria-invalid={!!formErrors.full_name}
            aria-describedby={formErrors.full_name ? "fullName-error" : undefined}
            className="h-10"
          />
        </Field>

        <Field label={copy.register.username} htmlFor="username" error={formErrors.username}>
          <Input
            id="username"
            name="username"
            type="text"
            autoComplete="username"
            placeholder={copy.register.usernamePlaceholder}
            aria-invalid={!!formErrors.username}
            aria-describedby={formErrors.username ? "username-error" : undefined}
            className="h-10"
          />
        </Field>

        <Field label={copy.register.email} htmlFor="email" error={formErrors.email} optional>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder={copy.register.emailPlaceholder}
            aria-invalid={!!formErrors.email}
            aria-describedby={formErrors.email ? "email-error" : undefined}
            className="h-10"
          />
        </Field>

        <Field label={copy.register.phone} htmlFor="phone" optional>
          <Input
            id="phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder={copy.register.phonePlaceholder}
            className="h-10"
          />
        </Field>

        <Field
          label={copy.common.password}
          htmlFor="password"
          error={formErrors.password}
          hint={!formErrors.password ? copy.register.passwordHint : undefined}
        >
          <PasswordInput
            id="password"
            name="password"
            autoComplete="new-password"
            placeholder={copy.register.passwordPlaceholder}
            aria-invalid={!!formErrors.password}
            aria-describedby={formErrors.password ? "password-error" : "password-hint"}
            className="h-10"
          />
        </Field>

        <p className="text-xs leading-5 text-muted-foreground">
          Akun pendaftar dibuat dengan peran awal <span className="font-medium text-foreground">Pendaftar PPDB</span>.
          Peran lain ditetapkan oleh admin sekolah.
        </p>

        <Button type="submit" size="lg" className="w-full" disabled={isLoading}>
          {isLoading ? copy.register.submitting : copy.register.submit}
        </Button>

        <p className="text-xs leading-5 text-muted-foreground">{copy.register.terms}</p>
      </form>
    </AuthShell>
  )
}
