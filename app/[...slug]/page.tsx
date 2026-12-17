'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Suspense } from 'react'
import { IconArrowLeft } from '@tabler/icons-react'
import { Construction } from 'lucide-react'

import { AppShell } from '@/components/layout/app-shell'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useMenus, flattenMenuItems } from '@/hooks/use-menus'
import { useSessionGuard } from '@/hooks/use-session-guard'
import { MENU_MODULES } from '@/lib/menu-modules'
import { normalizeAppPath } from '@/lib/menu-routes'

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
      <AppShell title="Memuat halaman" description="Memeriksa sesi pengguna">
        <div className="space-y-5 px-4 lg:px-6" aria-label="Memeriksa sesi" aria-busy="true">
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
      <AppShell title="Memuat menu..." description="Menyiapkan halaman">
        <div className="space-y-5 px-4 lg:px-6" aria-label="Memuat menu" aria-busy="true">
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
              <CardTitle className="text-base">Menu tidak dapat dimuat</CardTitle>
              <CardDescription>{error}</CardDescription>
            </CardHeader>
            <CardContent className="flex gap-2">
              <Button size="sm" onClick={reload}>Coba lagi</Button>
              <Button size="sm" variant="outline" asChild>
                <Link href="/dashboard">Ke dashboard</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </AppShell>
    )
  }

  if (menu && Module) {
    return (
      <AppShell title={menu.label} description={`Modul ${menu.label}`}>
        <Module />
      </AppShell>
    )
  }

  if (menu && !Module) {
    return (
      <AppShell title={menu.label} description="Modul ini sudah terdaftar di menu, tetapi halamannya belum tersedia.">
        <div className="px-4 lg:px-6">
          <Card className="max-w-2xl border-border/80 shadow-sm">
            <CardHeader className="space-y-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Construction className="size-5" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <CardTitle className="text-lg">Modul belum tersedia</CardTitle>
                <CardDescription>
                  Menu ini sudah ada di sistem dan dapat diakses oleh peran Anda, tetapi tampilan frontend-nya belum diimplementasikan.
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-2 text-sm">
                <Badge variant="secondary">Code: {menu.code}</Badge>
                <Badge variant="outline" className="font-mono text-[11px]">{menu.path}</Badge>
                {menu.group ? <Badge variant="outline">{menu.group}</Badge> : null}
              </div>
              <div className="flex flex-wrap gap-2">
                <Button asChild size="sm">
                  <Link href="/dashboard">
                    <IconArrowLeft className="size-4" />
                    <span>Kembali ke dashboard</span>
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </AppShell>
    )
  }

  return (
    <AppShell title="Halaman tidak ditemukan" description="Route tidak terdaftar pada menu Anda.">
      <div className="px-4 lg:px-6">
        <Card className="max-w-xl border-border/80">
          <CardHeader>
            <CardTitle className="text-lg">Halaman tidak ditemukan</CardTitle>
            <CardDescription>
              <span className="font-mono text-xs">{normalizedPath}</span> tidak tersedia atau tidak terdaftar di menu akses Anda.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild size="sm">
              <Link href="/dashboard">Ke dashboard</Link>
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
