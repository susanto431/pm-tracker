'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Navbar from '../../components/Navbar'
import { api, todayKey, formatDate } from '../../lib/api'

function StatCard({ label, value, sub }) {
  return (
    <div className="bg-gray-50 rounded-xl p-4">
      <div className="text-xs text-gray-500 mb-1">{label}</div>
      <div className="text-2xl font-medium text-gray-800">{value}</div>
      {sub && <div className="text-xs text-gray-400 mt-0.5">{sub}</div>}
    </div>
  )
}

function ProgressRow({ label, color, done, total }) {
  const pct = total > 0 ? Math.round(done / total * 100) : 0
  return (
    <div className="flex items-center gap-3 py-2">
      <div className="flex items-center gap-2 w-44 shrink-0">
        <div className="w-2 h-2 rounded-full shrink-0" style={{ background: color }} />
        <span className="text-xs text-gray-500 truncate">{label}</span>
      </div>
      <div className="flex-1 h-1.5 rounded-full bg-gray-100 overflow-hidden">
        <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: color }} />
      </div>
      <span className="text-xs text-gray-400 w-12 text-right shrink-0">{done}/{total}</span>
    </div>
  )
}

export default function DashboardPage() {
  const router = useRouter()
  const [tasks, setTasks] = useState({ templates: [], custom: [] })
  const [checks, setChecks] = useState([])
  const [history, setHistory] = useState({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!localStorage.getItem('pm_token')) { router.replace('/auth'); return }
    Promise.all([api.tasks.all(), api.checks.get(todayKey()), api.checks.history()]).then(([t, c, h]) => {
      setTasks(t || { templates: [], custom: [] })
      setChecks(c || [])
      setHistory(h || {})
      setLoading(false)
    })
  }, [])

  const allTasks = [...(tasks.templates || []), ...(tasks.custom || [])]
  const doneIds = new Set(checks.filter(c => c.done).map(c => c.taskId))
  const total = allTasks.length
  const done = allTasks.filter(t => doneIds.has(t.id)).length
  const pct = total > 0 ? Math.round(done / total * 100) : 0

  const pm = allTasks.filter(t => t.role === 'pm')
  const ba = allTasks.filter(t => t.role === 'ba')
  const sh = allTasks.filter(t => t.role === 'sh')
  const pending = allTasks.filter(t => !doneIds.has(t.id)).sort((a, b) => a.time.localeCompare(b.time))

  const histKeys = Object.keys(history).filter(k => k !== todayKey()).sort().reverse().slice(0, 7)

  if (loading) return <><Navbar /><div className="p-8 text-center text-sm text-gray-400">Memuat...</div></>

  return (
    <>
      <Navbar />
      <main className="max-w-3xl mx-auto px-4 py-6">
        <div className="text-xs text-gray-400 mb-1">{formatDate(todayKey())}</div>
        <h1 className="text-xl font-medium text-gray-800 mb-5">Dashboard harian</h1>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <StatCard label="Progress hari ini" value={`${pct}%`} sub={`${done} dari ${total} task`} />
          <StatCard label="PM selesai" value={pm.filter(t => doneIds.has(t.id)).length} sub={`dari ${pm.length}`} />
          <StatCard label="BA selesai" value={ba.filter(t => doneIds.has(t.id)).length} sub={`dari ${ba.length}`} />
          <StatCard label="Kolaborasi" value={sh.filter(t => doneIds.has(t.id)).length} sub={`dari ${sh.length}`} />
        </div>

        <div className="bg-white border border-gray-100 rounded-xl p-5 mb-5">
          <div className="text-sm font-medium text-gray-700 mb-3">Progress per peran</div>
          <ProgressRow label="Product & Project Manager" color="#534AB7" done={pm.filter(t => doneIds.has(t.id)).length} total={pm.length} />
          <ProgressRow label="Business Analyst" color="#0F6E56" done={ba.filter(t => doneIds.has(t.id)).length} total={ba.length} />
          <ProgressRow label="Kolaborasi" color="#993C1D" done={sh.filter(t => doneIds.has(t.id)).length} total={sh.length} />
        </div>

        {pending.length > 0 ? (
          <div className="bg-white border border-gray-100 rounded-xl p-5 mb-5">
            <div className="text-sm font-medium text-gray-700 mb-3">Belum selesai hari ini</div>
            {pending.slice(0, 6).map(t => {
              const color = t.role === 'pm' ? '#534AB7' : t.role === 'ba' ? '#0F6E56' : '#993C1D'
              const label = t.role === 'pm' ? 'PM' : t.role === 'ba' ? 'BA' : 'PM+BA'
              return (
                <div key={t.id} className="flex items-center gap-3 py-2 border-t border-gray-50 first:border-t-0">
                  <span className="text-xs text-gray-400 w-10 shrink-0">{t.time}</span>
                  <span className="text-sm text-gray-700 flex-1">{t.name}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full font-medium shrink-0" style={{ background: color + '20', color }}>{label}</span>
                </div>
              )
            })}
            {pending.length > 6 && <div className="text-xs text-gray-400 pt-2">+{pending.length - 6} lainnya</div>}
          </div>
        ) : total > 0 ? (
          <div className="bg-[#E1F5EE] rounded-xl p-6 text-center mb-5">
            <div className="text-2xl mb-2">✓</div>
            <div className="text-sm font-medium text-[#085041]">Semua task selesai!</div>
          </div>
        ) : null}

        {histKeys.length > 0 && (
          <div className="bg-white border border-gray-100 rounded-xl p-5">
            <div className="text-sm font-medium text-gray-700 mb-3">7 hari terakhir</div>
            {histKeys.map(k => {
              const chk = history[k] || {}
              const d = allTasks.filter(t => chk[t.id]).length
              const p = total > 0 ? Math.round(d / total * 100) : 0
              return (
                <div key={k} className="flex items-center gap-3 py-2 border-t border-gray-50 first:border-t-0">
                  <span className="text-xs text-gray-400 w-20 shrink-0">{k.slice(5)}</span>
                  <div className="flex-1 h-1.5 rounded-full bg-gray-100 overflow-hidden">
                    <div className="h-full rounded-full bg-[#534AB7]" style={{ width: `${p}%` }} />
                  </div>
                  <span className="text-xs text-gray-400 w-16 text-right shrink-0">{d}/{total} ({p}%)</span>
                </div>
              )
            })}
          </div>
        )}
      </main>
    </>
  )
}
