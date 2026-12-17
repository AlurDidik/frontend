'use client'

import * as React from 'react'
import { IconMoon, IconSun } from '@tabler/icons-react'
import { useTheme } from 'next-themes'
import { Button } from '@/components/ui/button'
import { t } from '@/lib/locales'

const emptySubscribe = () => () => {}

/** Accessible button to toggle between light and dark themes. */
export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme()
  const mounted = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  )

  const isDark = mounted && resolvedTheme === 'dark'
  const label = isDark ? t.auth.common.switchToLightMode : t.auth.common.switchToDarkMode

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      aria-label={label}
      title={label}
      className={className}
    >
      {isDark ? (
        <IconSun className="size-4" aria-hidden="true" />
      ) : (
        <IconMoon className="size-4" aria-hidden="true" />
      )}
    </Button>
  )
}
