'use client'

import * as React from 'react'
import { dismissToast, subscribeToasts, type ToastItem, type ToastVariant } from '@/lib/toast'
import { cn } from '@/lib/utils'

const variantClasses: Record<ToastVariant, string> = {
  default: 'border-border bg-card text-card-foreground',
  success: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200',
  destructive: 'border-destructive/40 bg-destructive/10 text-destructive',
  warning: 'border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-200',
}

export function Toaster() {
  const [items, setItems] = React.useState<ToastItem[]>([])

  React.useEffect(() => {
    return subscribeToasts(setItems)
  }, [])

  if (items.length === 0) return null

  return (
    <div
      aria-live="polite"
      aria-label="Notifications"
      className="fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0"
    >
      {items.map((item) => (
        <div
          key={item.id}
          role="status"
          className={cn(
            'flex items-start justify-between gap-3 rounded-lg border p-4 shadow-lg backdrop-blur-sm transition-all',
            variantClasses[item.variant ?? 'default'],
          )}
        >
          <div className="space-y-1 text-sm">
            {item.title ? <p className="font-semibold leading-none">{item.title}</p> : null}
            {item.description ? <p className="text-xs opacity-90">{item.description}</p> : null}
          </div>
          <button
            type="button"
            aria-label="Tutup notifikasi"
            onClick={() => dismissToast(item.id)}
            className="rounded px-1.5 py-0.5 text-xs opacity-70 hover:opacity-100 cursor-pointer"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  )
}
