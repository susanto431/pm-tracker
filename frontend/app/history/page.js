'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Navbar from '../../components/Navbar'
import { api, todayKey, formatDate } from '../../lib/api'

export default function HistoryPage() {
  const router = useRouter()
  const [tasks, setTasks] = useState([])
  const [history, setHistory] = useState({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!localStorage.getItem('pm_token')) { router.replace('/auth'); return }
    Promise.all([api.tasks.all(), api.checks.history()]).then(([t, h]) => {
      setTasks([...(t?.templates || []), ...(t?.custom || [])])
      setHistory(h || {})
      setLoading(false)
    })
  }, [])

  const keys = Object.keys(history).sort().reverse()

  if (loading) return <><Navbar /><div className="p-8 text-center text-sm text-gray-400">Memuat...</div></>

  return (
    <>
      <Navbar />
      <main className="max-w-3xl mx-auto px-4 py-6">
        <h1 className="text-xl font-medium text-gray-800 mb-5">Riwayat</h1>

        {keys.length === 0 ? (
          <div className="text-center py-16 text-gray-400 text-sm">Belum ada riwayat. Mulai centang task hari ini!</div>
        ) : keys.map(k => {
          const chk = history[k] || {}
          const isToday = k === todayKey()
          const done = tasks.filter(t => chk[t.id])
          const notDone = tasks.filter(t => !chk[t.id])
          const pct = tasks.length > 0 ? Math.round(done.length / tasks.length * 100) : 0

          return (
            <div key={k} className="bg-white border border-gray-100 rounded-xl p-5 mb-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <span className="text-sm font-medium text-gray-800">{formatDate(k)}</span>
                  {isToday && <span className="ml-2 text-xs text-[#534AB7] font-medium">— hari ini</span>}
                </div>
                <span className="text-sm font-medium text-gray-700">{pct}%</span>
              </div>
              <div className="h-2 rounded-full bg-gray-100 overflow-hidden mb-4">
                <div className="h-full rounded-full bg-[#534AB7] transition-all" style={{ width: `${pct}%` }} />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {done.map(t => (
                  <span key={t.id} className="text-xs px-2.5 py-1 rounded-full bg-[#E1F5EE] text-[#085041]">{t.name}</span>
                ))}
                {notDone.slice(0, 4).map(t => (
                  <span key={t.id} className="text-xs px-2.5 py-1 rounded-full bg-gray-50 text-gray-400">{t.name}</span>
                ))}
                {notDone.length > 4 && (
                  <span className="text-xs px-2.5 py-1 rounded-full bg-gray-50 text-gray-400">+{notDone.length - 4} lainnya</span>
                )}
              </div>
            </div>
          )
        })}
      </main>
    </>
  )
}
