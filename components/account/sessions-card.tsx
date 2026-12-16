'use client'

import { useCallback, useEffect, useState } from 'react'
import { AuthFeedback } from '@/components/auth/auth-feedback'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { authApi, getErrorMessage, type UserSessionItem } from '@/lib/auth-api'
import { toast, toastApiError } from '@/lib/toast'

export function SessionsCard() {
  const [sessions, setSessions] = useState<UserSessionItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [revokingId, setRevokingId] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await authApi.sessions()
      setSessions(data)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    authApi
      .sessions()
      .then((data) => {
        if (active) setSessions(data)
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const handleRevoke = async (id: string) => {
    setRevokingId(id)
    try {
      await authApi.revokeSession(id)
      toast({ variant: 'success', title: 'Sesi dicabut' })
      await load()
    } catch (err) {
      toastApiError(err, 'Gagal mencabut sesi')
    } finally {
      setRevokingId(null)
    }
  }

  return (
    <Card className="border-border/80 shadow-sm lg:col-span-2">
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div>
            <CardTitle className="text-lg">Sesi Perangkat Aktif</CardTitle>
            <CardDescription>
              Daftar sesi login Anda melalui <code>GET /api/v1/auth/sessions</code>.
            </CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={load} disabled={loading}>
            {loading ? 'Memuat...' : 'Muat Ulang'}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {error ? <AuthFeedback variant="error">{error}</AuthFeedback> : null}
        {!loading && sessions.length === 0 ? (
          <p className="text-sm text-muted-foreground">Belum ada sesi tercatat.</p>
        ) : (
          <div className="space-y-3">
            {sessions.map((s) => (
              <div
                key={s.id}
                className="flex flex-col justify-between gap-3 rounded-lg border border-border/70 bg-muted/20 p-3 sm:flex-row sm:items-center"
              >
                <div className="space-y-1 text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-foreground">
                      {s.device_info || 'Perangkat Tidak Diketahui'}
                    </span>
                    <Badge variant={s.revoked_at ? 'secondary' : 'default'}>
                      {s.revoked_at ? 'Dicabut' : 'Aktif'}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    IP: {s.ip_address || '—'} · Terakhir aktif: {s.last_used_at || s.created_at}
                  </p>
                </div>
                {!s.revoked_at ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleRevoke(s.id)}
                    disabled={revokingId === s.id}
                  >
                    {revokingId === s.id ? 'Mencabut...' : 'Cabut Sesi'}
                  </Button>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
