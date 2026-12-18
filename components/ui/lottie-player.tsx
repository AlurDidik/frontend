'use client'

import * as React from 'react'
import { Lottie } from 'lottie-react'
import { cn } from '@/lib/utils'

const emptySubscribe = () => () => {}

export type LottiePlayerProps = {
  animationData: object
  loop?: boolean
  autoplay?: boolean
  className?: string
  label?: string
}

/** Client-safe Lottie wrapper that respects prefers-reduced-motion. */
export function LottiePlayer({
  animationData,
  loop = false,
  autoplay = true,
  className,
  label,
}: LottiePlayerProps) {
  const mounted = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  )

  const prefersReducedMotion =
    mounted &&
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (!mounted) {
    return <div className={cn('size-12 shrink-0', className)} aria-hidden="true" />
  }

  return (
    <div
      className={cn('size-12 shrink-0', className)}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <Lottie
        src={animationData}
        loop={prefersReducedMotion ? false : loop}
        autoplay={prefersReducedMotion ? false : autoplay}
        className="size-full"
      />
    </div>
  )
}
