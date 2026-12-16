export type ToastVariant = 'default' | 'success' | 'destructive' | 'warning'

export interface ToastItem {
  id: string
  title?: string
  description?: string
  variant?: ToastVariant
  duration?: number
}

export type ToastInput = Omit<ToastItem, 'id'>
