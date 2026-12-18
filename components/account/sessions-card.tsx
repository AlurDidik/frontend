'use client'

import { useCallback, useEffect, useState } from 'react'
import { IconDeviceDesktop, IconRefresh } from '@tabler/icons-react'
import { AuthFeedback } from '@/components/auth/auth-feedback'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { TablePagination } from '@/components/ui/table-pagination'
import { authApi, getErrorMessage, type UserSessionItem } from '@/lib/auth-api'
import { t } from '@/lib/locales'
import { toast, toastApiError } from '@/lib/toast'

const copy = t.account.sessions

function formatSessionTime(value?: string | null) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

const PAGE_SIZE = 10

export function SessionsCard() {
  const [sessions, setSessions] = useState<UserSessionItem[]>([])
  const [page, setPage] = useState(1)
  const [totalItems, setTotalItems] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [revokingId, setRevokingId] = useState<string | null>(null)
  const [confirmSession, setConfirmSession] = useState<UserSessionItem | null>(null)

  const load = useCallback(async (targetPage = page) => {
    setLoading(true)
    setError(null)
    try {
      const data = await authApi.sessions({ page: targetPage, per_page: PAGE_SIZE })
      setSessions(data.items)
      setPage(data.page)
      setTotalItems(data.totalItems)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [page])

  useEffect(() => {
    let active = true
    authApi
      .sessions({ page: 1, per_page: PAGE_SIZE })
      .then((data) => {
        if (active) {
          setSessions(data.items)
          setPage(data.page)
          setTotalItems(data.totalItems)
        }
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
      toast({ variant: 'success', title: copy.revokeSuccessToast })
      await load(page)
    } catch (err) {
      toastApiError(err, copy.revokeErrorToast)
    } finally {
      setRevokingId(null)
    }
  }

  const activeCount = sessions.filter((s) => !s.revoked_at).length

  return (
    <Card className="border-border/80 shadow-sm">
      <CardHeader className="border-b border-border/60 pb-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <CardTitle className="text-base font-semibold">{copy.title}</CardTitle>
              {!loading && sessions.length > 0 ? (
                <Badge variant="secondary" className="font-normal">
                  {copy.activeCount(activeCount)}
                </Badge>
              ) : null}
            </div>
            <CardDescription>{copy.description}</CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={() => void load(page)} disabled={loading} className="shrink-0">
            <IconRefresh className={`size-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>{loading ? copy.loading : copy.refresh}</span>
          </Button>
        </div>
      </CardHeader>
      <CardContent className="pt-4">
        {error ? <AuthFeedback variant="error" className="mb-4">{error}</AuthFeedback> : null}

        {loading && sessions.length === 0 ? (
          <div className="space-y-3">
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="rounded-lg border border-border/70 p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-4 w-40" />
                    <Skeleton className="h-3.5 w-64 max-w-full" />
                  </div>
                  <Skeleton className="h-8 w-20" />
                </div>
              </div>
            ))}
          </div>
        ) : !loading && sessions.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border/80 bg-muted/20 px-4 py-6">
            <p className="text-sm font-medium text-foreground">{copy.emptyTitle}</p>
            <p className="mt-1 text-sm text-muted-foreground">{copy.emptyDescription}</p>
          </div>
        ) : (
          <>
          <div className="space-y-3">
            {sessions.map((s) => {
              const isRevoked = !!s.revoked_at
              return (
                <div
                  key={s.id}
                  className={`flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-start sm:justify-between ${
                    isRevoked ? 'border-border/60 bg-muted/10' : 'border-border/70 bg-background'
                  }`}
                >
                  <div className="min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <IconDeviceDesktop className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                        <span className="truncate text-sm font-medium text-foreground">
                          {s.device_info || copy.unknownDevice}
                        </span>
                      </div>
                      <Badge variant={isRevoked ? 'secondary' : 'outline'} className={isRevoked ? '' : 'border-success-border bg-success text-success-foreground'}>
                        {isRevoked ? copy.statusRevoked : copy.statusActive}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      <span>{copy.ipLabel} <span className="font-mono text-[11px] text-foreground/80">{s.ip_address || '—'}</span></span>
                      <span>{copy.lastActiveLabel} {formatSessionTime(s.last_used_at || s.created_at)}</span>
                      <span>{copy.createdAtLabel} {formatSessionTime(s.created_at)}</span>
                    </div>
                  </div>
                  {!isRevoked ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setConfirmSession(s)}
                      disabled={revokingId === s.id}
                      className="shrink-0 sm:self-center"
                    >
                      {revokingId === s.id ? copy.revokingButton : copy.revokeButton}
                    </Button>
                  ) : null}
                </div>
              )
            })}
          </div>
          <div className="mt-4">
            <TablePagination
              page={page}
              pageSize={PAGE_SIZE}
              totalItems={totalItems}
              onPageChange={(nextPage) => void load(nextPage)}
            />
          </div>
          </>
        )}
      </CardContent>

      <ConfirmDialog
        open={!!confirmSession}
        onOpenChange={(open) => {
          if (!open) setConfirmSession(null)
        }}
        title={copy.confirmDialog.title}
        description={
          <>
            {copy.confirmDialog.descriptionPrefix}{' '}
            <span className="font-medium text-foreground">
              {confirmSession?.device_info || copy.unknownDevice}
            </span>{' '}
            {copy.confirmDialog.descriptionMiddle(confirmSession?.ip_address)}
          </>
        }
        cancelLabel={copy.confirmDialog.cancel}
        confirmLabel={copy.confirmDialog.confirm}
        loadingLabel={copy.confirmDialog.confirming}
        isLoading={!!revokingId}
        onConfirm={async () => {
          if (!confirmSession) return
          await handleRevoke(confirmSession.id)
          setConfirmSession(null)
        }}
      />
    </Card>
  )
}
