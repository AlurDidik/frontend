'use client'

import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

export type ConfirmDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: ReactNode
  description?: ReactNode
  cancelLabel?: string
  confirmLabel?: string
  loadingLabel?: string
  confirmVariant?: 'default' | 'destructive' | 'outline'
  isLoading?: boolean
  dismissible?: boolean
  onConfirm: () => void | Promise<void>
}

/** Reusable confirmation modal wrapping Dialog and action buttons. */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  cancelLabel = 'Batal',
  confirmLabel = 'Konfirmasi',
  loadingLabel = 'Memproses...',
  confirmVariant = 'destructive',
  isLoading = false,
  dismissible = false,
  onConfirm,
}: ConfirmDialogProps) {
  const preventDismiss = !dismissible || isLoading

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!isLoading) onOpenChange(nextOpen)
      }}
    >
      <DialogContent
        showCloseButton={!preventDismiss}
        onPointerDownOutside={(e) => {
          if (preventDismiss) e.preventDefault()
        }}
        onInteractOutside={(e) => {
          if (preventDismiss) e.preventDefault()
        }}
        onEscapeKeyDown={(e) => {
          if (preventDismiss) e.preventDefault()
        }}
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description ? <DialogDescription>{description}</DialogDescription> : null}
        </DialogHeader>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={isLoading}
            onClick={() => onOpenChange(false)}
          >
            {cancelLabel}
          </Button>
          <Button
            type="button"
            variant={confirmVariant}
            disabled={isLoading}
            onClick={onConfirm}
          >
            {isLoading ? loadingLabel : confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
