/* eslint-disable @next/next/no-img-element */
"use client"

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

export default function LoginPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [formErrors, setFormErrors] = useState<{identifier: string, password: string}>({})

  const onSubmit = async (data: { identifier: string; password: string }) => {
    setIsLoading(true)
    // Manual validation
    if (!data.identifier) {
      setFormErrors({ identifier: 'Username/email wajib diisi', password: '' })
      setIsLoading(false)
      return
    }
    if (!data.password) {
      setFormErrors({ identifier: '', password: 'Password wajib diisi' })
      setIsLoading(false)
      return
    }

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })
      const result = await response.json()
      
      if (result.success) {
        localStorage.setItem('access_token', result.token)
        localStorage.setItem('user_id', String(result.userId))
        router.push('/')
      } else {
        alert(result.error || 'Login failed')
      }
    } catch (error) {
      alert('Connection error')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-gray-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-lg p-8 max-w-md width-full">
        <h2 className="text-2xl font-bold mb-6 text-center">Masuk ke Akun</h2>
        
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Username atau Email</label>
            <input 
              type="text"
              placeholder="username atau email"
              className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              style={{ borderColor: formErrors.identifier ? 'red' : 'initial' }}
            />
            {formErrors.identifier && <p className="text-sm text-red-600">Username/email wajib diisi</p>}
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Kata Sandi</label>
            <input 
              type="password"
              placeholder="Masukkan kata sandi"
              className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              style={{ borderColor: formErrors.password ? 'red' : 'initial' }}
            />
            {formErrors.password && <p className="text-sm text-red-600">Password wajib diisi</p>}
          </div>
          
          <button type="submit" className="w-full py-2 bg-blue-600 text-white font-medium rounded hover:bg-blue-700 transition-colors disabled:opacity-50">
            {isLoading ? 'Masuk...' : 'Masuk ke Akun'}
          </button>
          
          <p className="text-center text-sm mt-4">
            Belum punya akun? <a href="/daftar" className="text-blue-600 hover underline">Daftar sekarang</a>
          </p>
        </form>
      </div>
    </div>
  )
}
