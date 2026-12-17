"use client"

import Link from "next/link"
import * as React from "react"
import {
  IconArrowRight,
  IconCalendarEvent,
  IconClipboardList,
  IconShieldCheck,
  IconUser,
} from "@tabler/icons-react"

import { AuthFeedback } from "@/components/auth/auth-feedback"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useSessionGuard } from "@/hooks/use-session-guard"
import { useMenus } from "@/hooks/use-menus"
import { authApi, getErrorMessage, type MeResponse } from "@/lib/auth-api"
import { t } from "@/lib/locales"

const copy = t.dashboard.content

type LoadState = "loading" | "ready" | "error"

function getGreetingName(sessionName?: string | null, me?: MeResponse | null) {
  return me?.full_name || sessionName || me?.username || copy.defaultUserName
}

function StatItem({
  icon,
  label,
  value,
  detail,
  loading,
}: {
  icon: React.ReactNode
  label: string
  value: React.ReactNode
  detail?: React.ReactNode
  loading?: boolean
}) {
  return (
    <div className="min-w-0 px-4 py-4 sm:px-5">
      <div className="flex items-center gap-2 text-xs font-medium tracking-wide text-muted-foreground">
        <span className="text-muted-foreground/80">{icon}</span>
        <span>{label}</span>
      </div>
      <div className="mt-2 min-h-7">
        {loading ? <Skeleton className="h-7 w-24" /> : <div className="text-xl font-semibold tracking-tight tabular-nums text-foreground">{value}</div>}
      </div>
      {detail ? (
        <div className="mt-1.5 min-h-5 text-sm text-muted-foreground">
          {loading ? <Skeleton className="h-4 w-32" /> : detail}
        </div>
      ) : null}
    </div>
  )
}

export function DashboardContent() {
  const { session, isChecking } = useSessionGuard()
  const [me, setMe] = React.useState<MeResponse | null>(null)
  const [permissionCount, setPermissionCount] = React.useState<number | null>(null)
  const [status, setStatus] = React.useState<LoadState>("loading")
  const [error, setError] = React.useState<string | null>(null)
  const [reloadKey, setReloadKey] = React.useState(0)
  const { menus, status: menusStatus, error: menusError, reload: reloadMenus } = useMenus({
    enabled: !!session && !isChecking,
  })

  const quickMenus = React.useMemo(() => {
    const out: { code: string; label: string; path: string; group: string }[] = []
    const walk = (items: typeof menus) => {
      for (const m of items) {
        if (m.path && m.path !== "/dashboard" && m.is_active !== false) {
          out.push({ code: m.code, label: m.label, path: m.path, group: m.group || copy.defaultMenuGroup })
        }
        if (m.children?.length) walk(m.children)
      }
    }
    walk(menus)
    return out.slice(0, 8)
  }, [menus])

  React.useEffect(() => {
    if (isChecking || !session) return
    let active = true

    const load = async () => {
      setStatus("loading")
      setError(null)
      try {
        const meRes = await authApi.me()
        if (!active) return
        setMe(meRes)

        const roleCount = meRes.role_codes?.length ?? session.roleCodes?.length ?? 0
        // Prefer permissions from /me when available; fall back to permissions endpoint.
        if (Array.isArray(meRes.permissions)) {
          setPermissionCount(meRes.permissions.length)
        } else if (session.userId > 0) {
          try {
            const permsRes = await authApi.permissions(session.userId)
            if (!active) return
            setPermissionCount(permsRes.permissions?.length ?? 0)
          } catch {
            if (!active) return
            setPermissionCount(null)
          }
        } else {
          setPermissionCount(null)
        }

        // keep roleCount referenced for clarity (used via me/session below)
        void roleCount
        setStatus("ready")
      } catch (err) {
        if (!active) return
        setError(getErrorMessage(err))
        setStatus("error")
      }
    }

    void load()
    return () => {
      active = false
    }
  }, [isChecking, session, reloadKey])

  const handleRetry = () => {
    setError(null)
    setStatus("loading")
    setReloadKey((k) => k + 1)
    reloadMenus()
  }

  if (isChecking) {
    return (
      <div className="space-y-5 px-4 lg:px-6" aria-label={copy.checkingAriaLabel} aria-busy="true">
        <div className="space-y-2">
          <Skeleton className="h-7 w-56" />
          <Skeleton className="h-4 w-80 max-w-full" />
        </div>
        <Card className="border-border/80 py-0">
          <CardContent className="grid gap-4 p-5 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="space-y-3">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-7 w-28" />
                <Skeleton className="h-4 w-36" />
              </div>
            ))}
          </CardContent>
        </Card>
        <div className="grid gap-4 lg:grid-cols-2">
          {Array.from({ length: 2 }).map((_, i) => (
            <Card key={i} className="border-border/80">
              <CardContent className="space-y-3 p-5">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-12 w-full rounded-lg" />
                <Skeleton className="h-12 w-full rounded-lg" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  if (!session) {
    return (
      <div className="px-4 lg:px-6">
        <Card className="border-border/80">
          <CardContent className="py-10 text-sm text-muted-foreground">{copy.redirectingToLogin}</CardContent>
        </Card>
      </div>
    )
  }

  const name = getGreetingName(session.fullName || session.username, me)
  const roleCodes = me?.role_codes?.length ? me.role_codes : session.roleCodes ?? []
  const menuLoadError = menusError
  const identity = me?.email || session.username || "—"
  const isLoading = status === "loading"

  return (
    <div className="flex flex-col gap-5 px-4 lg:px-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <p className="text-xs font-semibold tracking-[0.16em] uppercase text-primary">{copy.eyebrow}</p>
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">{copy.welcome(name)}</h2>
          <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
            {copy.subtitle}
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span className="inline-flex size-2 rounded-full bg-success-foreground" aria-hidden="true" />
          <span>{copy.sessionActive}</span>
          {session.username ? <span className="text-muted-foreground/60">•</span> : null}
          {session.username ? <span className="font-medium text-foreground/80">{session.username}</span> : null}
        </div>
      </div>

      {error ? (
        <AuthFeedback variant="error" title={copy.dashboardErrorTitle}>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <span>{error}</span>
            <Button variant="outline" size="sm" onClick={handleRetry}>
              {copy.retry}
            </Button>
          </div>
        </AuthFeedback>
      ) : null}

      {!error && menuLoadError ? (
        <AuthFeedback variant="error" title={copy.menusErrorTitle}>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <span>{menuLoadError}</span>
            <Button variant="outline" size="sm" onClick={reloadMenus}>
              {copy.reloadMenus}
            </Button>
          </div>
        </AuthFeedback>
      ) : null}

      <Card className="border-border/80 py-0 shadow-sm">
        <div className="grid divide-y divide-border/70 sm:grid-cols-2 sm:divide-x sm:divide-y-0 xl:grid-cols-4 xl:divide-y-0">
          <StatItem
            icon={<IconUser className="size-4" />}
            label={copy.stats.accountLabel}
            loading={isLoading}
            value={name}
            detail={<span className="block truncate">{identity}</span>}
          />
          <StatItem
            icon={<IconShieldCheck className="size-4" />}
            label={copy.stats.activeRolesLabel}
            loading={isLoading && roleCodes.length === 0 && !me}
            value={roleCodes.length > 0 ? copy.stats.activeRolesCount(roleCodes.length) : copy.stats.noRolesValue}
            detail={
              roleCodes.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {roleCodes.slice(0, 3).map((role) => (
                    <Badge key={role} variant="secondary" className="font-normal">
                      {role}
                    </Badge>
                  ))}
                  {roleCodes.length > 3 ? (
                    <span className="text-xs text-muted-foreground">{copy.stats.moreRoles(roleCodes.length - 3)}</span>
                  ) : null}
                </div>
              ) : (
                copy.stats.noRolesDetail
              )
            }
          />
          <StatItem
            icon={<IconClipboardList className="size-4" />}
            label={copy.stats.permissionsLabel}
            loading={isLoading && permissionCount === null}
            value={permissionCount ?? "—"}
            detail={
              permissionCount === 0
                ? copy.stats.noPermissionsDetail
                : permissionCount !== null
                  ? copy.stats.activePermissionsDetail
                  : copy.stats.unavailablePermissionsDetail
            }
          />
          <StatItem
            icon={<IconCalendarEvent className="size-4" />}
            label={copy.stats.accountStatusLabel}
            loading={false}
            value={me?.is_active === false ? copy.stats.statusInactive : copy.stats.statusActive}
            detail={
              me
                ? me.is_verified
                  ? copy.stats.verifiedDetail
                  : copy.stats.unverifiedDetail
                : copy.stats.sessionSyncDetail
            }
          />
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.85fr)]">
        <Card className="border-border/80 shadow-sm">
          <CardHeader className="border-b border-border/60 pb-4">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <CardTitle className="text-base font-semibold">{copy.quickAccess.title}</CardTitle>
                <CardDescription>{copy.quickAccess.description}</CardDescription>
              </div>
              {!isLoading && quickMenus.length > 0 ? (
                <span className="shrink-0 rounded-md bg-muted px-2 py-1 text-xs text-muted-foreground">
                  {copy.quickAccess.menuCount(quickMenus.length)}
                </span>
              ) : null}
            </div>
          </CardHeader>
          <CardContent className="pt-4">
            {menusStatus === "loading" || menusStatus === "idle" ? (
              <div className="grid gap-2 sm:grid-cols-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-14 w-full rounded-lg" />
                ))}
              </div>
            ) : quickMenus.length > 0 ? (
              <div className="grid gap-2 sm:grid-cols-2">
                {quickMenus.map((item) => (
                  <Link
                    key={item.code}
                    href={item.path}
                    className="group flex items-center justify-between gap-3 rounded-lg border border-border/70 bg-background px-4 py-3 transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">{item.label}</p>
                      <p className="truncate text-xs text-muted-foreground">{item.group}</p>
                    </div>
                    <IconArrowRight
                      className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-focus-visible:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                ))}
              </div>
            ) : (
              <div className="rounded-lg border border-dashed border-border/80 bg-muted/20 px-4 py-6">
                <p className="font-medium text-foreground">{copy.quickAccess.emptyTitle}</p>
                <p className="mt-1 max-w-md text-sm leading-6 text-muted-foreground">
                  {copy.quickAccess.emptyDescription}
                </p>
                <Button asChild className="mt-4" size="sm">
                  <Link href="/akun">{copy.quickAccess.emptyCta}</Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-border/80 shadow-sm">
          <CardHeader className="border-b border-border/60 pb-4">
            <CardTitle className="text-base font-semibold">{copy.nextSteps.title}</CardTitle>
            <CardDescription>{copy.nextSteps.description}</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border/60">
              <div className="flex items-start justify-between gap-4 px-6 py-4">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground">{copy.nextSteps.securityTitle}</p>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">
                    {copy.nextSteps.securityDescription}
                  </p>
                </div>
                <Button asChild variant="outline" size="sm" className="shrink-0">
                  <Link href="/akun">{copy.nextSteps.securityCta}</Link>
                </Button>
              </div>
              <div className="flex items-start justify-between gap-4 px-6 py-4">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground">{copy.nextSteps.accessTitle}</p>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">
                    {copy.nextSteps.accessDescription}
                  </p>
                </div>
                <Button asChild variant="ghost" size="sm" className="shrink-0">
                  <Link href="/">{copy.nextSteps.accessCta}</Link>
                </Button>
              </div>
              {me?.must_change_password ? (
                <div className="px-6 py-4">
                  <AuthFeedback variant="info" title={copy.nextSteps.mustChangePasswordTitle}>
                    {copy.nextSteps.mustChangePasswordDescription}
                  </AuthFeedback>
                </div>
              ) : null}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
