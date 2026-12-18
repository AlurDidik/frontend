'use client'

import Link from 'next/link'
import { AuthFeedback } from '@/components/auth/auth-feedback'
import { AuthShell } from '@/components/auth/auth-shell'
import { Field } from '@/components/auth/field'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { PasswordInput } from '@/components/ui/password-input'
import { useLoginForm } from '@/hooks/use-login-form'
import { t } from '@/lib/locales'

const copy = t.auth

export default function LoginPage() {
  const { isLoading, formErrors, error, onSubmit } = useLoginForm()

  return (
    <AuthShell
      eyebrow={copy.login.eyebrow}
      title={copy.login.title}
      description={copy.login.description}
      footer={
        <p className="text-sm text-muted-foreground">
          {copy.login.noAccount}{' '}
          <Link href="/daftar" className="font-medium text-primary hover:underline">
            {copy.login.registerLink}
          </Link>
        </p>
      }
    >
      <form onSubmit={onSubmit} className="space-y-5" noValidate>
        {error ? <AuthFeedback variant="error">{error}</AuthFeedback> : null}

        <Field label={copy.common.emailOrUsername} htmlFor="identifier" error={formErrors.identifier}>
          <Input
            id="identifier"
            name="identifier"
            type="text"
            autoComplete="username"
            placeholder={copy.common.emailOrUsernamePlaceholder}
            aria-invalid={!!formErrors.identifier}
            aria-describedby={formErrors.identifier ? 'identifier-error' : undefined}
            className="h-10"
          />
        </Field>

        <Field label={copy.common.password} htmlFor="password" error={formErrors.password}>
          <PasswordInput
            id="password"
            name="password"
            autoComplete="current-password"
            placeholder={copy.common.passwordPlaceholder}
            aria-invalid={!!formErrors.password}
            aria-describedby={formErrors.password ? 'password-error' : undefined}
            className="h-10"
          />
        </Field>

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Checkbox id="rememberMe" name="rememberMe" />
            <Label htmlFor="rememberMe" className="cursor-pointer text-sm font-normal text-muted-foreground">
              {copy.login.rememberMe}
            </Label>
          </div>
          <Link href="/lupa-password" className="text-sm font-medium text-primary hover:underline">
            {copy.common.forgotPasswordLink}
          </Link>
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={isLoading}>
          {isLoading ? copy.login.submitting : copy.login.submit}
        </Button>

        <p className="text-center text-sm text-muted-foreground">
          {copy.login.notVerified}{' '}
          <Link href="/verifikasi" className="font-medium text-primary hover:underline">
            {copy.login.verifyLink}
          </Link>
        </p>
      </form>
    </AuthShell>
  )
}
