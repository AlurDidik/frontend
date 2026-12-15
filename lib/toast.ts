export type ToastVariant = 'default' | 'success' | 'destructive' | 'warning'

export type ToastItem = {
  id: string
  title?: string
  description?: string
  variant?: ToastVariant
  duration?: number
}

export type ToastInput = Omit<ToastItem, 'id'>

type Listener = (toasts: ToastItem[]) => void

let toasts: ToastItem[] = []
const listeners = new Set<Listener>()
const timers = new Map<string, ReturnType<typeof setTimeout>>()

function emit() {
  for (const listener of listeners) {
    listener(toasts)
  }
}

export function subscribeToasts(listener: Listener): () => void {
  listeners.add(listener)
  listener(toasts)
  return () => {
    listeners.delete(listener)
  }
}

export function getToastsSnapshot(): ToastItem[] {
  return toasts
}

export function dismissToast(id: string) {
  const timer = timers.get(id)
  if (timer) {
    clearTimeout(timer)
    timers.delete(id)
  }
  toasts = toasts.filter((t) => t.id !== id)
  emit()
}

export function toast(input: ToastInput): string {
  const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
  const duration = input.duration ?? 4000
  const item: ToastItem = {
    id,
    variant: 'default',
    ...input,
  }

  toasts = [...toasts, item]
  emit()

  if (duration > 0) {
    const timer = setTimeout(() => dismissToast(id), duration)
    timers.set(id, timer)
  }

  return id
}

/**
 * Extract `message` from backend error payloads shaped like:
 * `{ error: { code, message, timestamp, details } }`, `Error` instances, or strings.
 */
export function extractApiErrorMessage(err: unknown, fallback = 'Terjadi kesalahan pada server.'): string {
  if (typeof err === 'string' && err.trim()) return err

  if (err && typeof err === 'object') {
    const record = err as Record<string, unknown>

    // Nested `{ error: { message: "..." } }`
    if (record.error && typeof record.error === 'object') {
      const nested = record.error as Record<string, unknown>
      if (typeof nested.message === 'string' && nested.message.trim()) {
        return nested.message
      }
    }

    // `Error` / `AuthApiError` with `.details` or `.message`
    if (Array.isArray(record.details) && record.details.length > 0) {
      const issues = record.details
        .map((d) => (d && typeof d === 'object' ? (d as { issue?: unknown }).issue : null))
        .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
      if (issues.length > 0) return issues.join(' ')
    }

    if (typeof record.message === 'string' && record.message.trim()) {
      return record.message
    }
  }

  if (err instanceof Error && err.message.trim()) return err.message
  return fallback
}

export function toastApiError(err: unknown, title = 'Terjadi Kesalahan'): string {
  const description = extractApiErrorMessage(err)
  return toast({
    variant: 'destructive',
    title,
    description,
  })
}
