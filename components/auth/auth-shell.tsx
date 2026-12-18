import type { ReactNode } from 'react'
import Link from 'next/link'
import { ThemeToggle } from '@/components/theme-toggle'
import { MotionFadeIn } from '@/components/ui/motion'
import { t } from '@/lib/locales'

type AuthShellProps = {
  eyebrow?: string
  title: string
  description: string
  children: ReactNode
  footer?: ReactNode
}

const copy = t.auth

export function AuthShell({ eyebrow = copy.brand.name, title, description, children, footer }: AuthShellProps) {
  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto flex min-h-screen w-full max-w-6xl items-center px-4 py-10 sm:px-6">
        <div className="grid w-full items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="hidden lg:block">
            <Link href="/" className="inline-flex items-center gap-3 text-foreground">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-sm font-semibold text-primary-foreground shadow-sm">
                {copy.brand.logoText}
              </span>
              <span className="text-lg font-semibold tracking-tight">{copy.brand.name}</span>
            </Link>
            <p className="mt-10 text-sm font-medium tracking-[0.18em] text-primary/80 uppercase">
              {copy.brand.tagline}
            </p>
            <h1 className="mt-4 max-w-xl text-4xl font-semibold leading-tight tracking-tight text-foreground">
              {copy.shell.headline}
            </h1>
            <p className="mt-4 max-w-lg text-base leading-7 text-muted-foreground">
              {copy.shell.description}
            </p>
            <div className="mt-10 grid max-w-md grid-cols-2 gap-4 text-sm">
              {copy.shell.features.map((feature) => (
                <div key={feature.title} className="rounded-xl border border-border bg-card p-4">
                  <p className="font-medium text-foreground">{feature.title}</p>
                  <p className="mt-1 text-muted-foreground">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="w-full">
            <div className="mb-6 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 lg:hidden">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-xs font-semibold text-primary-foreground">
                  {copy.brand.logoText}
                </span>
                <span className="text-base font-semibold tracking-tight">{copy.brand.name}</span>
              </div>
              <ThemeToggle className="ml-auto" />
            </div>

            <MotionFadeIn className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
              <div className="mb-6">
                <p className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">{eyebrow}</p>
                <h2 className="mt-3 text-2xl font-semibold tracking-tight text-foreground sm:text-[1.7rem]">
                  {title}
                </h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
              </div>
              {children}
              {footer ? <div className="mt-6 border-t border-border/70 pt-6">{footer}</div> : null}
            </MotionFadeIn>
            <p className="mt-6 text-center text-xs text-muted-foreground">{copy.brand.copyright}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
