/* eslint-disable @next/next/no-img-element */
"use client"

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function RegisterPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [formErrors, setFormErrors] = useState<{username: string, email: string, password: string, fullName: string, roleCode: string}>({
    username: '', email: '', password: '', fullName: '', roleCode: ''
  })

  const onSubmit = async (data: {
    username: string
    email: string
    password: string
    fullName: string
    roleCode: string
  }) => {
    setIsLoading(true)
    // Manual validation
    if (!data.username) {
      setFormErrors({ username: 'Username wajib diisi', email: '', password: '', fullName: '', roleCode: '' })
      setIsLoading(false)
      return
    }
    if (!data.email) {
      setFormErrors({ username: '', email: 'Email wajib diisi', password: '', fullName: '', roleCode: '' })
      setIsLoading(false)
      return
    }
    if (!data.password) {
      setFormErrors({ username: '', email: '', password: 'Password wajib diisi', fullName: '', roleCode: '' })
      setIsLoading(false)
      return
    }
    if (!data.fullName) {
      setFormErrors({ username: '', email: '', password: '', fullName: 'Nama lengkap wajib diisi', roleCode: '' })
      setIsLoading(false)
      return
    }
    if (!data.roleCode) {
      setFormErrors({ username: '', email: '', password: '', fullName: '', roleCode: 'Role wajib dipilih' })
      setIsLoading(false)
      return
    }

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })
      const result = await response.json()
      
      if (result.success) {
        alert('Registrasi berhasil! Silakan verifikasi akun Anda.')
        router.push('/login')
      } else {
        alert(result.error || 'Registrasi gagal')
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
        <h2 className="text-2xl font-bold mb-6 text-center">Daftar Akun Baru</h2>
        
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Username</label>
            <input 
              type="text"
              placeholder="username"
              className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              style={{ borderColor: formErrors.username ? 'red' : 'initial' }}
            />
            {formErrors.username && <p className="text-sm text-red-600">Username wajib diisi</p>}
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Email</label>
            <input 
              type="email"
              placeholder="email@domain.com"
              className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              style={{ borderColor: formErrors.email ? 'red' : 'initial' }}
            />
            {formErrors.email && <p className="text-sm text-red-600">Email wajib diisi</p>}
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
          
          <div>
            <label className="block text-sm font-medium mb-2">Nama Lengkap</label>
            <input 
              type="text"
              placeholder="Nama lengkap lengkap"
              className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              style={{ borderColor: formErrors.fullName ? 'red' : 'initial' }}
            />
            {formErrors.fullName && <p className="text-sm text-red-600">Nama lengkap wajib diisi</p>}
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Role Code</label>
            <select 
              className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              style={{ borderColor: formErrors.roleCode ? 'red' : 'initial' }}
            >
              <option value="" disabled>Pilih role</option>
              <option value="SISWA">Siswa</option>
              <option value="GURU_MAPEL">Guru Mapel</option>
              <option value="WALI_KELAS">Wali Kelas</option>
              <option value="OPERATOR_PPDB">Operator PPDB</option>
              <option value="SUPER_ADMIN">Super Admin</option>
            </select>
            {formErrors.roleCode && <p className="text-sm text-red-600">Role wajib dipilih</p>}
          </select>
          {/* <option value="SISWA">Siswa</option> */
          
          {/* <option value="GURU_MAPEL">Guru Mapel</option> */}
          
          {/* <option value="WALI_KELAS">Wali Kelas</option> */}
          
          {/* <option value="OPERATOR_PPDB">Operator PPDB</option> */}
          
          {/* <option value="SUPER_ADMIN">Super Admin</option> */}
          
          </select>
          {formErrors.roleCode && <p className="text-sm text-red-600">Role wajib dipilih</p>}
          {/* </select> */}
          
          {/* <p className="text-sm text-red-600">Role wajib dipilih</p> */}
          
          <button type="submit" className="w-full py-2 bg-blue-600 text-white font-medium rounded hover:bg-blue-700 transition-colors disabled:opacity-50">
            {isLoading ? 'Mendaftar...' : 'Daftar Akun'}
          </button>
          
          <p className="text-center text-sm mt-4">
            Sudah punya akun? <a href="/login" className="text-blue-600 hover underline">Masuk ke akun</a>
          </p>
        </form>
      </div>
    </div>
  )
}
