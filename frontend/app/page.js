'use client'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function Home() {
  const router = useRouter()
  useEffect(() => {
    const token = localStorage.getItem('pm_token')
    router.replace(token ? '/dashboard' : '/auth')
  }, [])
  return <div className="min-h-screen flex items-center justify-center bg-[#f5f5f0]">
    <div className="text-sm text-gray-500">Memuat...</div>
  </div>
}
