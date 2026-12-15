import { id } from './id'

export const locales = {
  id,
} as const

export type Locale = keyof typeof locales

export const defaultLocale: Locale = 'id'

export const t = locales[defaultLocale]
