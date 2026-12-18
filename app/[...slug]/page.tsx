'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Suspense } from 'react'
import { IconArrowLeft } from '@tabler/icons-react'

import { AppShell } from '@/components/layout/app-shell'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { LottiePlayer } from '@/components/ui/lottie-player'
import { MotionFadeIn } from '@/components/ui/motion'
import { Skeleton } from '@/components/ui/skeleton'
import { useMenus, flattenMenuItems } from '@/hooks/use-menus'
import { useSessionGuard } from '@/hooks/use-session-guard'
import { notFoundAnimation, workspacePulseAnimation } from '@/lib/lottie'
import { t } from '@/lib/locales'
import { MENU_MODULES } from '@/lib/menu-modules'
import { normalizeAppPath } from '@/lib/menu-routes'

const copy = t.dashboard.dynamicMenu

function DynamicMenuPageContent() {
  const pathname = usePathname()
  const { session, isChecking } = useSessionGuard()
  const { menus, status, error, reload } = useMenus({ enabled: !!session && !isChecking })

  const normalizedPath = normalizeAppPath(pathname)
  const flatMenus = flattenMenuItems(menus)
  const menu = flatMenus.find((m) => normalizeAppPath(m.path) === normalizedPath)
  const Module = menu ? MENU_MODULES[menu.code] : undefined

  if (isChecking || !session) {
    return (
      <AppShell title={copy.checkingTitle} description={copy.checkingDescription}>
        <div className="space-y-5 px-4 lg:px-6" aria-label={copy.checkingAriaLabel} aria-busy="true">
          <div className="space-y-2">
            <Skeleton className="h-7 w-48" />
            <Skeleton className="h-4 w-72 max-w-full" />
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Card key={i} className="border-border/80">
                <CardContent className="space-y-3 p-5">
                  <Skeleton className="h-5 w-2/5" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-4/5" />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </AppShell>
    )
  }

  if (status === 'loading' || status === 'idle') {
    return (
      <AppShell title={copy.loadingTitle} description={copy.loadingDescription}>
        <div className="space-y-5 px-4 lg:px-6" aria-label={copy.loadingAriaLabel} aria-busy="true">
          <div className="space-y-2">
            <Skeleton className="h-7 w-48" />
            <Skeleton className="h-4 w-72 max-w-full" />
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Card key={i} className="border-border/80">
                <CardContent className="space-y-3 p-5">
                  <Skeleton className="h-5 w-2/5" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-4/5" />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </AppShell>
    )
  }

  if (error) {
    return (
      <AppShell title="Gagal memuat menu" description="Tidak dapat memuat konfigurasi menu">
        <div className="px-4 lg:px-6">
          <Card className="max-w-lg border-border/80">
            <CardHeader>
              <CardTitle className="text-base">{copy.errorTitle}</CardTitle>
              <CardDescription>{error}</CardDescription>
            </CardHeader>
            <CardContent className="flex gap-2">
              <Button size="sm" onClick={reload}>{copy.retry}</Button>
              <Button size="sm" variant="outline" asChild>
                <Link href="/dashboard">{copy.toDashboard}</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </AppShell>
    )
  }

  if (menu && Module) {
    return (
      <AppShell title={menu.label} description={copy.moduleDescription(menu.label)}>
        <Module />
      </AppShell>
    )
  }

  if (menu && !Module) {
    return (
      <AppShell title={menu.label} description={copy.notImplementedShellDescription}>
        <MotionFadeIn className="px-4 lg:px-6">
          <Card className="max-w-2xl border-border/80 shadow-sm">
            <CardHeader className="space-y-3">
              <LottiePlayer animationData={workspacePulseAnimation} loop className="size-11" />
              <div className="space-y-1">
                <CardTitle className="text-lg">{copy.notImplementedTitle}</CardTitle>
                <CardDescription>
                  {copy.notImplementedDescription}
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-2 text-sm">
                <Badge variant="secondary">{copy.codePrefix(menu.code)}</Badge>
                <Badge variant="outline" className="font-mono text-[11px]">{menu.path}</Badge>
                {menu.group ? <Badge variant="outline">{menu.group}</Badge> : null}
              </div>
              <div className="flex flex-wrap gap-2">
                <Button asChild size="sm">
                  <Link href="/dashboard">
                    <IconArrowLeft className="size-4" />
                    <span>{copy.backToDashboard}</span>
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </MotionFadeIn>
      </AppShell>
    )
  }

  return (
    <AppShell title={copy.notFoundTitle} description={copy.notFoundShellDescription}>
      <div className="px-4 lg:px-6">
        <Card className="max-w-xl border-border/80">
          <CardHeader className="space-y-3">
            <LottiePlayer
              animationData={notFoundAnimation}
              loop
              className="size-16"
              label={copy.notFoundTitle}
            />
            <div className="space-y-1">
              <CardTitle className="text-lg">{copy.notFoundTitle}</CardTitle>
              <CardDescription>
                <span className="font-mono text-xs">{normalizedPath}</span> {copy.notFoundSuffix}
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <Button asChild size="sm">
              <Link href="/dashboard">{copy.toDashboard}</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  )
}

export default function DynamicMenuPage() {
  return (
    <Suspense
      fallback={
        <AppShell title="Memuat..." description="Menyiapkan halaman">
          <div className="space-y-5 px-4 lg:px-6" aria-label="Memuat halaman" aria-busy="true">
            <Skeleton className="h-7 w-48" />
            <Skeleton className="h-4 w-72 max-w-full" />
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Card key={i} className="border-border/80">
                  <CardContent className="space-y-3 p-5">
                    <Skeleton className="h-5 w-2/5" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-4/5" />
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </AppShell>
      }
    >
      <DynamicMenuPageContent />
    </Suspense>
  )
}
