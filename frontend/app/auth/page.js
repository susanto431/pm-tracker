'use client'
import { useState } from 'react'
import { api } from '../../lib/api'

export default function AuthPage() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [magicLink, setMagicLink] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const data = await api.auth.request(email)
      setMagicLink(data?.debugMagicLink || '')
      setSent(true)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f5f5f0] px-4">
      <div className="w-full max-w-sm">
        <div className="bg-[#534AB7] rounded-t-xl px-8 py-6">
          <div className="text-white font-medium text-lg">PM & BA Tracker</div>
          <div className="text-[#CECBF6] text-sm mt-1">Daily task management</div>
        </div>
        <div className="bg-white rounded-b-xl border border-t-0 border-gray-200 px-8 py-8">
          {!sent ? (
            <>
              <p className="text-sm text-gray-600 mb-6">Masukkan email kamu. Kami akan kirim magic link untuk login — tidak perlu password.</p>
              <form onSubmit={handleSubmit}>
                <input
                  type="email"
                  required
                  placeholder="kamu@email.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm mb-3 outline-none focus:border-[#534AB7] focus:ring-1 focus:ring-[#534AB7]"
                />
                {error && <p className="text-red-500 text-xs mb-3">{error}</p>}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#534AB7] text-white rounded-lg py-2.5 text-sm font-medium disabled:opacity-60"
                >
                  {loading ? 'Mengirim...' : 'Kirim Magic Link'}
                </button>
              </form>
            </>
          ) : (
            <div className="text-center">
              <div className="w-12 h-12 rounded-full bg-[#EEEDFE] flex items-center justify-center mx-auto mb-4">
                <svg width="24" height="24" fill="none" viewBox="0 0 24 24"><path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" stroke="#534AB7" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </div>
              <p className="font-medium text-gray-800 mb-2">Cek email kamu!</p>
              <p className="text-sm text-gray-500">
                {magicLink
                  ? <>Mode lokal aktif. Magic link dev untuk <strong>{email}</strong> sudah siap dipakai.</>
                  : <>Magic link sudah dikirim ke <strong>{email}</strong>. Berlaku 15 menit.</>}
              </p>
              {magicLink && (
                <a
                  href={magicLink}
                  className="mt-4 inline-flex items-center justify-center rounded-lg bg-[#534AB7] px-4 py-2 text-sm font-medium text-white"
                >
                  Buka Magic Link Dev
                </a>
              )}
              <button onClick={() => setSent(false)} className="mt-4 text-sm text-[#534AB7]">Kirim ulang</button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
