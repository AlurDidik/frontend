'use client'

import type { ReactNode } from 'react'
import { MotionConfig } from 'motion/react'

/** Global motion configuration respecting user reduced-motion preferences. */
export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>
}
