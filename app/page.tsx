import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function Home() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <Card className="w-full max-w-2xl">
        <CardHeader className="space-y-3">
          <Badge variant="secondary" className="w-fit">
            AlurDidik Platform
          </Badge>
          <CardTitle className="text-3xl font-bold">
            Sistem Pendaftaran &amp; Manajemen Sekolah
          </CardTitle>
          <CardDescription className="text-base">
            Platform terintegrasi untuk PPDB, pengelolaan siswa, kelas, nilai, dan rapor akademik.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Link href="/login">
            <Button size="lg">Masuk ke Akun</Button>
          </Link>
          <Link href="/daftar">
            <Button variant="outline" size="lg">
              Daftar Akun Baru
            </Button>
          </Link>
          <Link href="/dashboard">
            <Button variant="ghost" size="lg">
              Buka Dashboard
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  )
}
