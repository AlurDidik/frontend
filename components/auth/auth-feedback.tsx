import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

type AuthFeedbackProps = {
  variant: 'error' | 'success' | 'info'
  title?: string
  children: ReactNode
  className?: string
}

const styles = {
  error: 'border-destructive/20 bg-destructive/5 text-destructive',
  success: 'border-success-border bg-success text-success-foreground',
  info: 'border-primary/15 bg-primary/5 text-foreground',
} as const

const titleStyles = {
  error: 'text-destructive',
  success: 'text-success-foreground',
  info: 'text-foreground',
} as const

export function AuthFeedback({ variant, title, children, className }: AuthFeedbackProps) {
  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      aria-live={variant === 'error' ? 'assertive' : 'polite'}
      className={cn('rounded-xl border px-4 py-3 text-sm', styles[variant], className)}
    >
      {title ? <p className={cn('font-medium', titleStyles[variant])}>{title}</p> : null}
      <div className={cn(title ? 'mt-1' : '', 'leading-6')}>{children}</div>
    </div>
  )
}
