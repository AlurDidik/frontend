import './globals.css'
import type { ReactNode } from 'react'
import { Toaster } from '@/components/ui/toaster'

export const metadata = {
  title: 'AlurDidik - Sistem Pendaftaran & Manajemen Sekolah',
  description: 'Sistem terintegrasi untuk pendaftaran PPDB, manajemen siswa, dan pengelolaan akademik',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id-ID">
      <body className="min-h-screen bg-background text-foreground font-sans antialiased">
        {children}
        <Toaster />
      </body>
    </html>
  )
}
