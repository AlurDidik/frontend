/* eslint-disable @next/next/no-img-element */
"use client"

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

export default function DashboardPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('access_token')
    if (!token) {
      router.push('/login')
      return
    }

    fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/auth/user`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    })
    .then(res => res.json())
    .then(data => {
      setUser(data.user)
      setLoading(false)
    })
    .catch(() => {
      localStorage.removeItem('access_token')
      router.push('/login')
    })
  }, [router])

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <p>Loading...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253a5.966 5.966 0 01.083 2.06c.036.877.102 1.754.163 2.606a.746.746 0 00.059.029 7.768 7.768 0 00-.298.04c-.411.684-1.018 1.357-1.823 2.013C3.143 11.724 0 8.455 0 4.744c0-1.736.56-3.35 1.517-4.504a1.219 1.219 0 01.229-.183m0 1.85c.451-.166 1.015-.127 1.532.06l1.876.872a.435.435 0 01.218.394l1.842-1.063c.517-.293.799-.67 1.061-1.13.125-.205.183-.45.183-.705V5.183a1.018 1.018 0 00-.19-.06z"/>
                </svg>
              </div>
              <div>
                <h3 className="font-medium">Selamat Datang</h3>
                <p className="text-sm text-gray-500">Sistem AlurDidik</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">Selamat, {user.full_name || user.username}</span>
              <button 
                onClick={() => {
                  localStorage.removeItem('access_token')
                  localStorage.removeItem('user_id')
                  router.push('/login')
                }}
                className="text-xs text-red-600 hover underline"
              >
                Keluar
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Quick Stats Cards */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-medium mb-4">PPDB Baru</h3>
              <p className="text-3xl font-bold text-blue-600">0</p>
              <p className="text-sm text-gray-500">Calon siswa this year</p>
            </div>
            
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-medium mb-4">Siswa Aktif</h3>
              <p className="text-3xl font-bold text-green-600">0</p>
              <p className="text-sm text-gray-500">Daftar siswa terdaftar</p>
            </div>
            
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-medium mb-4">Guru Aktif</h3>
              <p className="text-3xl font-bold text-purple-600">0</p>
              <p className="text-sm text-gray-500">Daftar guru terdaftar</p>
            </div>
          </div>
          
          <div>
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-medium mb-4">Laporan Bulan Ini</h3>
              <p className="text-3xl font-bold text-orange-600">0</p>
              <p className="text-sm text-gray-500">Siswa lulus</p>
            </div>
            
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-medium mb-4">Absen Hari Ini</h3>
              <p className="text-3xl font-bold text-red-600">0</p>
              <p className="text-sm text-gray-500">Absen tercatat</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
