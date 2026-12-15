import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { t } from '@/lib/locales'
import Link from 'next/link'

const copy = t.auth

export default function Home() {
  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_oklch(0.96_0.03_262.881),_var(--background)_55%)]">
      <div className="mx-auto flex min-h-screen w-full max-w-6xl items-center px-4 py-10 sm:px-6">
        <div className="w-full">
          <div className="mb-10 flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-sm font-semibold text-primary-foreground shadow-sm">
              {copy.brand.logoText}
            </span>
            <span className="text-lg font-semibold tracking-tight text-foreground">{copy.brand.name}</span>
          </div>

          <div className="grid items-end gap-10 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <Badge variant="secondary" className="w-fit">
                {copy.home.badge}
              </Badge>
              <h1 className="mt-5 max-w-2xl text-4xl font-semibold leading-tight tracking-tight text-foreground sm:text-5xl">
                {copy.home.title}
              </h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
                {copy.home.description}
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Button asChild size="lg">
                  <Link href="/login">{copy.home.primaryCta}</Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link href="/daftar">{copy.home.secondaryCta}</Link>
                </Button>
                <Tooltip>
                  <TooltipTrigger>
                    <Button asChild variant="ghost" size="lg">
                      <Link href="/dashboard">{copy.home.tertiaryCta}</Link>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Memerlukan sesi login aktif</TooltipContent>
                </Tooltip>
              </div>
              <p className="mt-5 text-sm text-muted-foreground">{copy.home.note}</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {copy.shell.features.map((feature) => (
                <div
                  key={feature.title}
                  className="rounded-2xl border border-border/70 bg-card/70 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] backdrop-blur-sm"
                >
                  <div className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <span className="h-2 w-2 rounded-full bg-primary" aria-hidden="true" />
                  </div>
                  <p className="text-base font-medium text-foreground">{feature.title}</p>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{feature.description}</p>
                </div>
              ))}
              <div className="rounded-2xl border border-border/70 bg-card/70 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] backdrop-blur-sm sm:col-span-2">
                <p className="text-sm font-medium text-foreground">{copy.home.flowTitle}</p>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{copy.home.flowDescription}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
