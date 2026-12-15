'use client'

import Link from 'next/link'
import { AuthFeedback } from '@/components/auth/auth-feedback'
import { AuthShell } from '@/components/auth/auth-shell'
import { Field } from '@/components/auth/field'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useRegisterForm } from '@/hooks/use-register-form'
import { t } from '@/lib/locales'

const copy = t.auth
const ROLE_OPTIONS = [
  { value: 'APPLICANT', label: copy.register.roles.APPLICANT },
  { value: 'STUDENT', label: copy.register.roles.STUDENT },
  { value: 'TEACHER', label: copy.register.roles.TEACHER },
  { value: 'HOMEROOM_TEACHER', label: copy.register.roles.HOMEROOM_TEACHER },
  { value: 'OPERATOR', label: copy.register.roles.OPERATOR },
  { value: 'ADMIN', label: copy.register.roles.ADMIN },
] as const

export default function RegisterPage() {
  const { isLoading, formErrors, error, result, onSubmit } = useRegisterForm()

  if (result) {
    return (
      <AuthShell
        eyebrow={copy.register.successEyebrow}
        title={copy.register.successTitle}
        description={copy.register.successDescription}
        footer={
          <p className="text-sm text-muted-foreground">
            {copy.register.alreadyVerified}{' '}
            <Link href="/login" className="font-medium text-primary hover:underline">
              {copy.common.toLoginAccount}
            </Link>
          </p>
        }
      >
        <div className="space-y-5">
          <AuthFeedback variant="success" title={copy.register.successMessageTitle}>
            {copy.register.successMessage(result.username, result.role_code)}
          </AuthFeedback>

          <div className="rounded-xl border border-border bg-muted/30 p-4">
            <p className="text-sm font-medium text-foreground">{copy.register.tokenTitle}</p>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">{copy.register.tokenDescription}</p>
            <code className="mt-3 block break-all rounded-lg border border-border/80 bg-background px-3 py-2 text-xs text-foreground">
              {result.verification_token}
            </code>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Button asChild className="flex-1" size="lg">
              <Link href={`/verifikasi?token=${encodeURIComponent(result.verification_token)}`}>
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
          {copy.register.hasAccount}{' '}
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
            aria-describedby={formErrors.full_name ? 'fullName-error' : undefined}
            className="h-10"
          />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label={copy.register.username} htmlFor="username" error={formErrors.username}>
            <Input
              id="username"
              name="username"
              type="text"
              autoComplete="username"
              placeholder={copy.register.usernamePlaceholder}
              aria-invalid={!!formErrors.username}
              aria-describedby={formErrors.username ? 'username-error' : undefined}
              className="h-10"
            />
          </Field>

          <Field label={copy.register.role} htmlFor="roleCode" hint={copy.register.roleHint}>
            <select
              id="roleCode"
              name="roleCode"
              defaultValue="APPLICANT"
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {ROLE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <Field label={copy.register.email} htmlFor="email" error={formErrors.email} optional>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder={copy.register.emailPlaceholder}
            aria-invalid={!!formErrors.email}
            aria-describedby={formErrors.email ? 'email-error' : undefined}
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
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            placeholder={copy.register.passwordPlaceholder}
            aria-invalid={!!formErrors.password}
            aria-describedby={formErrors.password ? 'password-error' : 'password-hint'}
            className="h-10"
          />
        </Field>

        <Button type="submit" size="lg" className="w-full" disabled={isLoading}>
          {isLoading ? copy.register.submitting : copy.register.submit}
        </Button>

        <p className="text-xs leading-5 text-muted-foreground">{copy.register.terms}</p>
      </form>
    </AuthShell>
  )
}
