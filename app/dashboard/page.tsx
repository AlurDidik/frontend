'use client'

import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useLogout } from '@/hooks/use-logout'
import { useSessionGuard } from '@/hooks/use-session-guard'
import { t } from '@/lib/locales'

const copy = t.auth

export default function DashboardPage() {
  const { session, isChecking } = useSessionGuard()
  const { logout, isLoggingOut } = useLogout(session?.userId)

  if (isChecking || !session) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-sm text-center border-border/80">
          <CardHeader>
            <CardTitle>{copy.dashboard.loadingTitle}</CardTitle>
            <CardDescription>{copy.dashboard.loadingDescription}</CardDescription>
          </CardHeader>
        </Card>
      </div>
    )
  }

  const displayName = session.fullName || session.username || 'Pengguna'
  const initial = (displayName.trim()[0] || 'U').toUpperCase()

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_oklch(0.97_0.02_262.881),_var(--background)_45%)]">
      <header className="border-b border-border/70 bg-card/80 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-xs font-semibold text-primary-foreground">
              AD
            </span>
            <div>
              <h1 className="text-base font-semibold tracking-tight text-foreground">{copy.brand.name}</h1>
              <p className="text-xs text-muted-foreground">{copy.dashboard.brandSubtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
              <Link href="/akun">{copy.common.account}</Link>
            </Button>
            <div className="hidden items-center gap-3 rounded-full border border-border/70 bg-background/70 py-1.5 pl-1.5 pr-3 sm:flex">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                {initial}
              </span>
              <span className="max-w-[180px] truncate text-sm text-foreground">{displayName}</span>
            </div>
            <Button variant="outline" size="sm" onClick={logout} disabled={isLoggingOut}>
              {isLoggingOut ? copy.common.loggingOut : copy.common.logout}
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">{copy.dashboard.summaryEyebrow}</p>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              {copy.dashboard.greeting(displayName.split(' ')[0] || copy.dashboard.defaultUser)}
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
              {copy.dashboard.description}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {session.roleCodes.length > 0 ? (
              session.roleCodes.map((r) => (
                <Badge key={r} variant="secondary" className="font-medium">
                  {r}
                </Badge>
              ))
            ) : (
              <Badge variant="secondary">{copy.dashboard.defaultUser}</Badge>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label={copy.dashboard.stats.newPpdb} value="0" note={copy.dashboard.stats.newPpdbNote} tone="primary" />
          <StatCard label={copy.dashboard.stats.activeStudents} value="0" note={copy.dashboard.stats.activeStudentsNote} />
          <StatCard label={copy.dashboard.stats.activeTeachers} value="0" note={copy.dashboard.stats.activeTeachersNote} />
          <StatCard label={copy.dashboard.stats.needsAttention} value="0" note={copy.dashboard.stats.needsAttentionNote} tone="warn" />
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_0.9fr]">
          <Card className="border-border/80 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">{copy.dashboard.activityTitle}</CardTitle>
              <CardDescription>{copy.dashboard.activityDescription}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-xl border border-dashed border-border bg-muted/20 px-6 py-10 text-center">
                <p className="text-sm font-medium text-foreground">{copy.dashboard.activityEmptyTitle}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {copy.dashboard.activityEmptyDescription}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/80 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">{copy.dashboard.accountCardTitle}</CardTitle>
              <CardDescription>{copy.dashboard.accountCardDescription}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-xl border border-border/70 bg-muted/20 p-4">
                <p className="text-sm font-medium text-foreground">{copy.dashboard.securityTitle}</p>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                  {copy.dashboard.securityDescription}
                </p>
              </div>
              <Button asChild className="w-full" variant="outline">
                <Link href="/akun">{copy.dashboard.openAccount}</Link>
              </Button>
              <p className="text-xs leading-5 text-muted-foreground">
                {copy.dashboard.signedInAs(session.username, session.userId)}
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}

function StatCard({
  label,
  value,
  note,
  tone,
}: {
  label: string
  value: string
  note: string
  tone?: 'primary' | 'warn'
}) {
  const valueClass =
    tone === 'primary' ? 'text-primary' : tone === 'warn' ? 'text-amber-700' : 'text-foreground'
  return (
    <Card className="border-border/80 shadow-sm">
      <CardHeader className="pb-3">
        <CardDescription className="text-[13px]">{label}</CardDescription>
        <CardTitle className={`text-3xl font-semibold tracking-tight ${valueClass}`}>{value}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm leading-6 text-muted-foreground">{note}</p>
      </CardContent>
    </Card>
  )
}
