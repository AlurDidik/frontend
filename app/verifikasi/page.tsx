"use client"

import Link from "next/link"
import { Suspense, useState } from "react"
import { AuthFeedback } from "@/components/auth/auth-feedback"
import { AuthShell } from "@/components/auth/auth-shell"
import { Field } from "@/components/auth/field"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { LottiePlayer } from "@/components/ui/lottie-player"
import { Separator } from "@/components/ui/separator"
import { useVerifyForm } from "@/hooks/use-verify-form"
import { authApi } from "@/lib/auth-api"
import { successCheckAnimation } from "@/lib/lottie/success-check"
import { t } from "@/lib/locales"
import { toast, toastApiError } from "@/lib/toast"

const copy = t.auth

function VerifyForm() {
  const { token, setToken, isLoading, error, success, onSubmit } = useVerifyForm()
  const [resendId, setResendId] = useState("")
  const [resending, setResending] = useState(false)
  const [resentToken, setResentToken] = useState<string | null>(null)
  const showDevToken = process.env.NODE_ENV !== "production" && !!resentToken

  const onResend = async (e: React.FormEvent) => {
    e.preventDefault()
    const id = resendId.trim()
    if (!id) {
      toast({ variant: "destructive", title: copy.verify.resend.missingIdentifierToast })
      return
    }
    setResending(true)
    setResentToken(null)
    try {
      const res = await authApi.resendVerification({ identifier: id })
      setResentToken(res.verification_token)
      if (process.env.NODE_ENV !== "production") {
        setToken(res.verification_token)
      }
      toast({
        variant: "success",
        title: copy.verify.resend.successToast,
        description: copy.verify.resend.channelDescription(res.channel),
      })
    } catch (err) {
      toastApiError(err, copy.verify.resend.errorToast)
    } finally {
      setResending(false)
    }
  }

  return (
    <AuthShell
      eyebrow={copy.verify.eyebrow}
      title={copy.verify.title}
      description={copy.verify.description}
      footer={
        <p className="text-sm text-muted-foreground">
          {copy.verify.alreadyActive}{" "}
          <Link href="/login" className="font-medium text-primary hover:underline">
            {copy.common.toLoginAccount}
          </Link>
        </p>
      }
    >
      <form onSubmit={onSubmit} className="space-y-5" noValidate>
        {error ? <AuthFeedback variant="error">{error}</AuthFeedback> : null}
        {success ? (
          <div className="flex items-center gap-3 rounded-xl border border-success-border bg-success px-4 py-3 text-success-foreground">
            <LottiePlayer animationData={successCheckAnimation} className="size-10" />
            <div className="min-w-0 text-sm">
              <p className="font-medium">{copy.verify.successTitle}</p>
              <p className="mt-0.5 leading-6">
                {success} {copy.verify.successFollowUp}
              </p>
            </div>
          </div>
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

      {!success ? (
        <div className="mt-6 space-y-4">
          <Separator />
          <form onSubmit={onResend} className="space-y-3" noValidate>
            <p className="text-xs font-medium text-muted-foreground">
              {copy.verify.resend.prompt}
            </p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Input
                type="text"
                value={resendId}
                onChange={(e) => setResendId(e.target.value)}
                placeholder={copy.verify.resend.placeholder}
                className="h-9 flex-1"
                aria-label={copy.verify.resend.ariaLabel}
              />
              <Button type="submit" variant="outline" size="sm" disabled={resending} className="sm:self-auto">
                {resending ? copy.verify.resend.submitting : copy.verify.resend.submit}
              </Button>
            </div>
            {showDevToken ? (
              <p className="text-xs text-muted-foreground">
                {copy.verify.resend.devTokenLabel} <code className="font-mono text-foreground">{resentToken}</code>
              </p>
            ) : resentToken ? (
              <p className="text-xs text-muted-foreground">{copy.verify.resend.sentNotice}</p>
            ) : null}
          </form>
        </div>
      ) : null}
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
