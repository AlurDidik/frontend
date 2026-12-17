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

type LoadState = "loading" | "ready" | "error"

function getGreetingName(sessionName?: string | null, me?: MeResponse | null) {
  return me?.full_name || sessionName || me?.username || "Pengguna"
}

export function DashboardContent() {
  const { session, isChecking } = useSessionGuard()
  const [me, setMe] = React.useState<MeResponse | null>(null)
  const [permissionCount, setPermissionCount] = React.useState<number | null>(null)
  const [status, setStatus] = React.useState<LoadState>("loading")
  const [error, setError] = React.useState<string | null>(null)
  const [reloadKey, setReloadKey] = React.useState(0)
  const { menus, status: menusStatus, error: menusError, reload: reloadMenus } = useMenus({
    enabled: !!session?.userId && !isChecking,
  })

  React.useEffect(() => {
    if (isChecking || !session?.userId) return
    let active = true

    Promise.all([
      authApi.me(),
      authApi
        .permissions(session.userId)
        .catch(() => ({ user_id: session.userId, permissions: [] as string[] })),
    ])
      .then(([meRes, permsRes]) => {
        if (!active) return
        setMe(meRes)
        setPermissionCount(permsRes.permissions?.length ?? 0)
        setStatus("ready")
      })
      .catch((err) => {
        if (!active) return
        setError(getErrorMessage(err))
        setStatus("error")
      })

    return () => {
      active = false
    }
  }, [isChecking, session?.userId, reloadKey])

  const handleRetry = () => {
    setError(null)
    setStatus("loading")
    setReloadKey((k) => k + 1)
    reloadMenus()
  }

  if (isChecking) {
    return (
      <div className="px-4 lg:px-6">
        <Card className="border-border/80">
          <CardContent className="py-10 text-sm text-muted-foreground">Memuat sesi...</CardContent>
        </Card>
      </div>
    )
  }

  if (!session) {
    return (
      <div className="px-4 lg:px-6">
        <Card className="border-border/80">
          <CardContent className="py-10 text-sm text-muted-foreground">Mengarahkan ke halaman masuk...</CardContent>
        </Card>
      </div>
    )
  }

  const name = getGreetingName(session.fullName || session.username, me)
  const roleCodes = session.roleCodes ?? []
  const quickMenus = menus.filter((m) => m.path !== "/dashboard").slice(0, 6)
  const menuLoadError = menusError

  return (
    <div className="flex flex-col gap-4 px-4 lg:px-6">
      <div className="space-y-1">
        <p className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">Ringkasan</p>
        <h2 className="text-2xl font-semibold tracking-tight text-foreground">Selamat datang, {name}</h2>
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
          Ini ringkasan akun dan akses Anda di AlurDidik. Modul akademik dan PPDB akan muncul di sini sesuai peran yang
          aktif.
        </p>
      </div>

      {error ? (
        <AuthFeedback variant="error" title="Gagal memuat data dashboard">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <span>{error}</span>
            <Button variant="outline" size="sm" onClick={handleRetry}>
              Coba lagi
            </Button>
          </div>
        </AuthFeedback>
      ) : null}

      {!error && menuLoadError ? (
        <AuthFeedback variant="error" title="Gagal memuat menu">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <span>{menuLoadError}</span>
            <Button variant="outline" size="sm" onClick={reloadMenus}>
              Muat ulang menu
            </Button>
          </div>
        </AuthFeedback>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card className="border-border/80">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <IconUser className="size-4" /> Akun
            </CardDescription>
            <CardTitle className="text-lg">{status === "loading" ? <Skeleton className="h-6 w-36" /> : name}</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            {status === "loading" ? <Skeleton className="h-4 w-28" /> : me?.email || session.username || "—"}
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <IconShieldCheck className="size-4" /> Peran aktif
            </CardDescription>
            <CardTitle className="text-lg">{roleCodes.length > 0 ? `${roleCodes.length} peran` : "Belum ada peran"}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {roleCodes.length > 0 ? (
              roleCodes.map((role) => (
                <Badge key={role} variant="secondary">
                  {role}
                </Badge>
              ))
            ) : (
              <span className="text-sm text-muted-foreground">Hubungi admin untuk penetapan peran.</span>
            )}
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <IconClipboardList className="size-4" /> Izin akses
            </CardDescription>
            <CardTitle className="text-lg">
              {status === "loading" ? <Skeleton className="h-6 w-16" /> : (permissionCount ?? "—")}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            {permissionCount === 0 ? "Belum ada izin. Periksa penetapan peran." : "Permission aktif untuk akun ini."}
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <IconCalendarEvent className="size-4" /> Status sesi
            </CardDescription>
            <CardTitle className="text-lg">Aktif</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">Anda masuk sebagai {session.username || "pengguna"}.</CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <Card className="border-border/80">
          <CardHeader>
            <CardTitle className="text-lg">Akses cepat</CardTitle>
            <CardDescription>Menu yang tersedia untuk akun Anda.</CardDescription>
          </CardHeader>
          <CardContent>
            {menusStatus === "loading" || menusStatus === "idle" ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-16 w-full rounded-xl" />
                ))}
              </div>
            ) : quickMenus.length > 0 ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {quickMenus.map((item) => (
                  <Link
                    key={item.code}
                    href={item.path}
                    className="group flex items-center justify-between rounded-xl border border-border/70 bg-card px-4 py-3 transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-foreground">{item.label}</p>
                      <p className="truncate text-xs text-muted-foreground">{item.path}</p>
                    </div>
                    <IconArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                  </Link>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-border/80 bg-muted/20 px-4 py-6">
                <p className="font-medium text-foreground">Belum ada modul yang ditugaskan</p>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                  Menu akan muncul sesuai peran Anda. Untuk sementara, Anda bisa mengelola keamanan akun.
                </p>
                <Button asChild className="mt-4" size="sm">
                  <Link href="/akun">Buka pengaturan akun</Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardHeader>
            <CardTitle className="text-lg">Langkah berikutnya</CardTitle>
            <CardDescription>Hal yang bisa Anda lakukan sekarang.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="rounded-xl border border-border/70 p-4">
              <p className="font-medium text-foreground">Periksa keamanan akun</p>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                Pastikan kata sandi kuat dan tinjau sesi perangkat aktif.
              </p>
              <Button asChild variant="outline" size="sm" className="mt-3">
                <Link href="/akun">Kelola akun</Link>
              </Button>
            </div>
            <div className="rounded-xl border border-border/70 p-4">
              <p className="font-medium text-foreground">Butuh bantuan?</p>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                Jika akses belum sesuai, hubungi admin sekolah untuk penyesuaian peran.
              </p>
              <Button asChild variant="ghost" size="sm" className="mt-3 px-0">
                <Link href="/">Kembali ke beranda</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
