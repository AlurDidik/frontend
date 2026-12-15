'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function RegisterPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [formErrors, setFormErrors] = useState<{
    username?: string
    email?: string
    password?: string
    fullName?: string
    roleCode?: string
  }>({})

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsLoading(true)
    const formData = new FormData(e.currentTarget)
    const username = (formData.get('username') as string | null)?.trim()
    const email = (formData.get('email') as string | null)?.trim()
    const password = formData.get('password') as string | null
    const fullName = (formData.get('fullName') as string | null)?.trim()
    const roleCode = formData.get('roleCode') as string | null

    if (!username) {
      setFormErrors({ username: 'Username wajib diisi' })
      setIsLoading(false)
      return
    }
    if (!email) {
      setFormErrors({ email: 'Email wajib diisi' })
      setIsLoading(false)
      return
    }
    if (!password) {
      setFormErrors({ password: 'Password wajib diisi' })
      setIsLoading(false)
      return
    }
    if (!fullName) {
      setFormErrors({ fullName: 'Nama lengkap wajib diisi' })
      setIsLoading(false)
      return
    }
    if (!roleCode) {
      setFormErrors({ roleCode: 'Role wajib dipilih' })
      setIsLoading(false)
      return
    }
    setFormErrors({})

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL ?? ''}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password, fullName, roleCode }),
      })
      const result = await response.json()

      if (result.success) {
        alert('Registrasi berhasil! Silakan verifikasi akun Anda.')
        router.push('/login')
      } else {
        alert(result.error || 'Registrasi gagal')
      }
    } catch {
      alert('Gagal terhubung ke server')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Daftar Akun Baru</CardTitle>
          <CardDescription>Buat akun baru untuk melanjutkan ke AlurDidik</CardDescription>
        </CardHeader>

        <form onSubmit={onSubmit}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <Input id="username" name="username" type="text" placeholder="username" />
              {formErrors.username && (
                <p className="text-sm text-destructive">{formErrors.username}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" placeholder="email@domain.com" />
              {formErrors.email && (
                <p className="text-sm text-destructive">{formErrors.email}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Kata Sandi</Label>
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="Masukkan kata sandi"
              />
              {formErrors.password && (
                <p className="text-sm text-destructive">{formErrors.password}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="fullName">Nama Lengkap</Label>
              <Input id="fullName" name="fullName" type="text" placeholder="Nama lengkap" />
              {formErrors.fullName && (
                <p className="text-sm text-destructive">{formErrors.fullName}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="roleCode">Role</Label>
              <select
                id="roleCode"
                name="roleCode"
                defaultValue=""
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="" disabled>
                  Pilih role
                </option>
                <option value="APPLICANT">Pendaftar PPDB</option>
                <option value="STUDENT">Siswa</option>
                <option value="TEACHER">Guru Mapel</option>
                <option value="HOMEROOM_TEACHER">Wali Kelas</option>
                <option value="OPERATOR">Operator PPDB</option>
                <option value="ADMIN">Admin</option>
              </select>
              {formErrors.roleCode && (
                <p className="text-sm text-destructive">{formErrors.roleCode}</p>
              )}
            </div>
          </CardContent>

          <CardFooter className="flex flex-col gap-4">
            <Button type="submit" size="lg" className="w-full" disabled={isLoading}>
              {isLoading ? 'Mendaftar...' : 'Daftar Akun'}
            </Button>
            <p className="text-center text-sm text-muted-foreground">
              Sudah punya akun?{' '}
              <Link href="/login" className="font-medium text-primary hover:underline">
                Masuk ke akun
              </Link>
            </p>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}
