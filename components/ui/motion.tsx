'use client'

import type { ReactNode } from 'react'
import { motion, type HTMLMotionProps } from 'motion/react'

const EASE_OUT = [0.22, 1, 0.36, 1] as const

export function MotionFadeIn({
  children,
  delay = 0,
  y = 8,
  className,
  ...props
}: HTMLMotionProps<'div'> & {
  children: ReactNode
  delay?: number
  y?: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, delay, ease: EASE_OUT }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  )
}

export function MotionStagger({
  children,
  stagger = 0.04,
  className,
  ...props
}: HTMLMotionProps<'div'> & {
  children: ReactNode
  stagger?: number
}) {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: stagger } },
      }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  )
}

export function MotionStaggerItem({
  children,
  className,
  ...props
}: HTMLMotionProps<'div'> & {
  children: ReactNode
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 8 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.2, ease: EASE_OUT },
        },
      }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  )
}

export function MotionInteractive({
  children,
  className,
  ...props
}: HTMLMotionProps<'div'> & {
  children: ReactNode
}) {
  return (
    <motion.div
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.99 }}
      transition={{ duration: 0.16, ease: EASE_OUT }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  )
}
