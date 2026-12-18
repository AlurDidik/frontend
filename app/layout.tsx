import './globals.css'
import type { ReactNode } from 'react'
import { MotionProvider } from '@/components/motion-provider'
import { ThemeProvider } from '@/components/theme-provider'
import { Toaster } from '@/components/ui/toaster'
import { TooltipProvider } from '@/components/ui/tooltip'
import { Nunito_Sans, Manrope } from "next/font/google";
import { cn } from "@/lib/utils";

const manropeHeading = Manrope({subsets:['latin'],variable:'--font-heading'});

const nunitoSans = Nunito_Sans({subsets:['latin'],variable:'--font-sans'});

export const metadata = {
  title: 'AlurDidik - Sistem Pendaftaran & Manajemen Sekolah',
  description: 'Sistem terintegrasi untuk pendaftaran PPDB, manajemen siswa, dan pengelolaan akademik',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id-ID" suppressHydrationWarning className={cn("font-sans", nunitoSans.variable, manropeHeading.variable)}>
      <body className="min-h-screen bg-background text-foreground font-sans antialiased">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <MotionProvider>
            <TooltipProvider>{children}</TooltipProvider>
            <Toaster />
          </MotionProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
