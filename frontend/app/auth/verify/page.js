'use client'
import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { api } from '../../../lib/api'
import { Suspense } from 'react'

function VerifyContent() {
  const router = useRouter()
  const params = useSearchParams()
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    const token = params.get('token')
    if (!token) { setStatus('error'); return }

    api.auth.verify(token).then(data => {
      if (data?.token) {
        localStorage.setItem('pm_token', data.token)
        localStorage.setItem('pm_user', JSON.stringify(data.user))
        setStatus('success')
        setTimeout(() => router.replace('/dashboard'), 1000)
      } else {
        setStatus('error')
      }
    }).catch(() => setStatus('error'))
  }, [])

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f5f5f0] px-4">
      <div className="text-center">
        {status === 'loading' && <>
          <div className="w-10 h-10 border-2 border-[#534AB7] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-sm text-gray-600">Memverifikasi link...</p>
        </>}
        {status === 'success' && <>
          <div className="w-12 h-12 rounded-full bg-[#E1F5EE] flex items-center justify-center mx-auto mb-4">
            <svg width="24" height="24" fill="none" viewBox="0 0 24 24"><path d="M5 13l4 4L19 7" stroke="#0F6E56" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </div>
          <p className="font-medium text-gray-800">Berhasil masuk!</p>
          <p className="text-sm text-gray-500 mt-1">Mengalihkan ke dashboard...</p>
        </>}
        {status === 'error' && <>
          <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4">
            <svg width="24" height="24" fill="none" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12" stroke="#E24B4A" strokeWidth="2" strokeLinecap="round"/></svg>
          </div>
          <p className="font-medium text-gray-800">Link tidak valid</p>
          <p className="text-sm text-gray-500 mt-1">Link sudah kadaluarsa atau sudah dipakai.</p>
          <button onClick={() => router.push('/auth')} className="mt-4 text-sm text-[#534AB7]">Minta link baru</button>
        </>}
      </div>
    </div>
  )
}

export default function VerifyPage() {
  return <Suspense><VerifyContent /></Suspense>
}
