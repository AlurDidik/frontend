'use client'

import Link from 'next/link'
import { Suspense } from 'react'
import { AuthFeedback } from '@/components/auth/auth-feedback'
import { AuthShell } from '@/components/auth/auth-shell'
import { Field } from '@/components/auth/field'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useVerifyForm } from '@/hooks/use-verify-form'
import { t } from '@/lib/locales'

const copy = t.auth

function VerifyForm() {
  const { token, setToken, isLoading, error, success, onSubmit } = useVerifyForm()

  return (
    <AuthShell
      eyebrow={copy.verify.eyebrow}
      title={copy.verify.title}
      description={copy.verify.description}
      footer={
        <p className="text-sm text-muted-foreground">
          {copy.verify.alreadyActive}{' '}
          <Link href="/login" className="font-medium text-primary hover:underline">
            {copy.common.toLoginAccount}
          </Link>
        </p>
      }
    >
      <form onSubmit={onSubmit} className="space-y-5" noValidate>
        {error ? <AuthFeedback variant="error">{error}</AuthFeedback> : null}
        {success ? (
          <AuthFeedback variant="success" title={copy.verify.successTitle}>
            {success} {copy.verify.successFollowUp}
          </AuthFeedback>
        ) : null}

        <Field label={copy.verify.tokenLabel} htmlFor="token" hint={copy.verify.tokenHint}>
          <Input
            id="token"
            name="token"
            type="text"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder={copy.verify.tokenPlaceholder}
            autoComplete="one-time-code"
            className="h-10 font-mono text-[13px]"
          />
        </Field>

        <Button type="submit" size="lg" className="w-full" disabled={isLoading || !!success}>
          {isLoading ? copy.verify.submitting : success ? copy.verify.verifiedDisabled : copy.verify.submit}
        </Button>

        {success ? (
          <Button asChild variant="outline" size="lg" className="w-full">
            <Link href="/login">{copy.verify.verifiedCta}</Link>
          </Button>
        ) : null}
      </form>
    </AuthShell>
  )
}

export default function VerifyPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background flex items-center justify-center p-4">
          <p className="text-sm text-muted-foreground">{copy.common.loading}</p>
        </div>
      }
    >
      <VerifyForm />
    </Suspense>
  )
}
