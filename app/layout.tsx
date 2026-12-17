import './globals.css'
import type { ReactNode } from 'react'
import { ThemeProvider } from '@/components/theme-provider'
import { Toaster } from '@/components/ui/toaster'
import { TooltipProvider } from '@/components/ui/tooltip'

export const metadata = {
  title: 'AlurDidik - Sistem Pendaftaran & Manajemen Sekolah',
  description: 'Sistem terintegrasi untuk pendaftaran PPDB, manajemen siswa, dan pengelolaan akademik',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id-ID" suppressHydrationWarning>
      <body className="min-h-screen bg-background text-foreground font-sans antialiased">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <TooltipProvider>{children}</TooltipProvider>
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  )
}
