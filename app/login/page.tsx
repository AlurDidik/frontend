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

export default function LoginPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [formErrors, setFormErrors] = useState<{ identifier?: string; password?: string }>({})

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsLoading(true)
    const formData = new FormData(e.currentTarget)
    const identifier = (formData.get('identifier') as string | null)?.trim()
    const password = formData.get('password') as string | null

    if (!identifier) {
      setFormErrors({ identifier: 'Username/email wajib diisi' })
      setIsLoading(false)
      return
    }
    if (!password) {
      setFormErrors({ password: 'Password wajib diisi' })
      setIsLoading(false)
      return
    }
    setFormErrors({})

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL ?? ''}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password }),
      })
      const result = await response.json()

      if (result.success) {
        localStorage.setItem('access_token', result.token)
        localStorage.setItem('user_id', String(result.userId))
        router.push('/dashboard')
      } else {
        alert(result.error || 'Login gagal')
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
          <CardTitle className="text-2xl">Masuk ke Akun</CardTitle>
          <CardDescription>Masukkan username atau email dan kata sandi Anda</CardDescription>
        </CardHeader>

        <form onSubmit={onSubmit}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="identifier">Username atau Email</Label>
              <Input
                id="identifier"
                name="identifier"
                type="text"
                placeholder="username atau email"
              />
              {formErrors.identifier && (
                <p className="text-sm text-destructive">{formErrors.identifier}</p>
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
          </CardContent>

          <CardFooter className="flex flex-col gap-4">
            <Button type="submit" size="lg" className="w-full" disabled={isLoading}>
              {isLoading ? 'Masuk...' : 'Masuk ke Akun'}
            </Button>
            <p className="text-center text-sm text-muted-foreground">
              Belum punya akun?{' '}
              <Link href="/daftar" className="font-medium text-primary hover:underline">
                Daftar sekarang
              </Link>
            </p>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}
