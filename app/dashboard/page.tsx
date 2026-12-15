'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

interface DashboardUser {
  full_name?: string
  username?: string
}

export default function DashboardPage() {
  const router = useRouter()
  const [user, setUser] = useState<DashboardUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('access_token')
    if (!token) {
      router.push('/login')
      return
    }

    fetch(`${process.env.NEXT_PUBLIC_BASE_URL ?? ''}/api/auth/user`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        setUser(data.user ?? {})
        setLoading(false)
      })
      .catch(() => {
        localStorage.removeItem('access_token')
        router.push('/login')
      })
  }, [router])

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-sm text-center">
          <CardHeader>
            <CardTitle>Memuat Dashboard</CardTitle>
            <CardDescription>Sistem AlurDidik</CardDescription>
          </CardHeader>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Badge>AlurDidik</Badge>
            <div>
              <h1 className="text-base font-semibold">Dashboard Akademik</h1>
              <p className="text-xs text-muted-foreground">Sistem Informasi Sekolah</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground">
              Selamat datang, {user.full_name || user.username || 'Pengguna'}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                localStorage.removeItem('access_token')
                localStorage.removeItem('user_id')
                router.push('/login')
              }}
            >
              Keluar
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardDescription>PPDB Baru</CardDescription>
              <CardTitle className="text-3xl text-primary">0</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">Calon siswa tahun ajaran aktif</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardDescription>Siswa Aktif</CardDescription>
              <CardTitle className="text-3xl">0</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">Total siswa terdaftar</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardDescription>Guru Aktif</CardDescription>
              <CardTitle className="text-3xl">0</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">Total guru terdaftar</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardDescription>Laporan Bulan Ini</CardDescription>
              <CardTitle className="text-3xl">0</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">Siswa lulus</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardDescription>Absen Hari Ini</CardDescription>
              <CardTitle className="text-3xl text-destructive">0</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">Absen tercatat</p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
