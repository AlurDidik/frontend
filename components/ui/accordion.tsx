'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'

interface AccordionContextValue {
  openValues: string[]
  toggle: (value: string) => void
}

const AccordionContext = React.createContext<AccordionContextValue | null>(null)
const AccordionItemContext = React.createContext<string>('')

export interface AccordionProps extends React.HTMLAttributes<HTMLDivElement> {
  type?: 'single' | 'multiple'
  defaultValue?: string | string[]
}

export function Accordion({
  type = 'single',
  defaultValue,
  className,
  children,
  ...props
}: AccordionProps) {
  const [openValues, setOpenValues] = React.useState<string[]>(() => {
    if (!defaultValue) return []
    return Array.isArray(defaultValue) ? defaultValue : [defaultValue]
  })

  const toggle = React.useCallback(
    (value: string) => {
      setOpenValues((prev) => {
        const exists = prev.includes(value)
        if (type === 'single') return exists ? [] : [value]
        return exists ? prev.filter((v) => v !== value) : [...prev, value]
      })
    },
    [type],
  )

  return (
    <AccordionContext.Provider value={{ openValues, toggle }}>
      <div className={cn('divide-y divide-border', className)} {...props}>
        {children}
      </div>
    </AccordionContext.Provider>
  )
}

export interface AccordionItemProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string
}

export function AccordionItem({ value, className, children, ...props }: AccordionItemProps) {
  return (
    <AccordionItemContext.Provider value={value}>
      <div className={cn('border-b border-border last:border-b-0', className)} {...props}>
        {children}
      </div>
    </AccordionItemContext.Provider>
  )
}

export function AccordionTrigger({
  className,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const ctx = React.useContext(AccordionContext)
  const value = React.useContext(AccordionItemContext)
  if (!ctx) throw new Error('AccordionTrigger must be used inside Accordion')
  const isOpen = ctx.openValues.includes(value)

  return (
    <button
      type="button"
      aria-expanded={isOpen}
      onClick={() => ctx.toggle(value)}
      className={cn(
        'flex w-full items-center justify-between py-4 text-left text-sm font-medium transition-all hover:underline cursor-pointer',
        className,
      )}
      {...props}
    >
      <span>{children}</span>
      <span className={cn('ml-2 text-xs text-muted-foreground transition-transform', isOpen && 'rotate-180')}>
        ▾
      </span>
    </button>
  )
}

export function AccordionContent({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  const ctx = React.useContext(AccordionContext)
  const value = React.useContext(AccordionItemContext)
  if (!ctx) throw new Error('AccordionContent must be used inside Accordion')
  if (!ctx.openValues.includes(value)) return null

  return (
    <div className={cn('pb-4 pt-0 text-sm text-muted-foreground', className)} {...props}>
      {children}
    </div>
  )
}
