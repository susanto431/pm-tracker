'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Navbar from '../../components/Navbar'
import { api, todayKey, formatDate } from '../../lib/api'

function Checkbox({ done, role, onClick }) {
  const colors = { pm: '#534AB7', ba: '#0F6E56', sh: '#993C1D' }
  const c = colors[role] || '#534AB7'
  return (
    <button onClick={onClick}
      className="w-5 h-5 rounded border flex items-center justify-center shrink-0 transition-all mt-0.5"
      style={{ background: done ? c : 'transparent', borderColor: done ? c : '#d1d5db' }}>
      {done && <svg width="10" height="10" fill="none" viewBox="0 0 10 10"><polyline points="1.5,5 4,7.5 8.5,2.5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>}
    </button>
  )
}

export default function ChecklistPage() {
  const router = useRouter()
  const [tasks, setTasks] = useState({ templates: [], custom: [] })
  const [checks, setChecks] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!localStorage.getItem('pm_token')) { router.replace('/auth'); return }
    Promise.all([api.tasks.all(), api.checks.get(todayKey())]).then(([t, c]) => {
      setTasks(t || { templates: [], custom: [] })
      setChecks(c || [])
      setLoading(false)
    })
  }, [])

  const allTasks = [...(tasks.templates || []), ...(tasks.custom || [])]
  const doneIds = new Set(checks.filter(c => c.done).map(c => c.taskId))

  async function toggle(taskId) {
    const isDone = doneIds.has(taskId)
    setChecks(prev => {
      const exists = prev.find(c => c.taskId === taskId)
      if (exists) return prev.map(c => c.taskId === taskId ? { ...c, done: !c.done } : c)
      return [...prev, { taskId, done: true }]
    })
    await api.checks.toggle(todayKey(), taskId, !isDone)
  }

  const groups = [
    { role: 'pm', label: 'Product & Project Manager', color: '#534AB7' },
    { role: 'ba', label: 'Business Analyst', color: '#0F6E56' },
    { role: 'sh', label: 'Kolaborasi (PM + BA)', color: '#993C1D' },
  ]

  if (loading) return <><Navbar /><div className="p-8 text-center text-sm text-gray-400">Memuat...</div></>

  return (
    <>
      <Navbar />
      <main className="max-w-3xl mx-auto px-4 py-6">
        <div className="text-xs text-gray-400 mb-1">{formatDate(todayKey())}</div>
        <h1 className="text-xl font-medium text-gray-800 mb-5">Checklist harian</h1>

        {groups.map(g => {
          const gt = allTasks.filter(t => t.role === g.role).sort((a, b) => a.time.localeCompare(b.time))
          const gd = gt.filter(t => doneIds.has(t.id)).length
          if (gt.length === 0) return null
          return (
            <div key={g.role} className="bg-white border border-gray-100 rounded-xl p-5 mb-4">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-2 h-2 rounded-full shrink-0" style={{ background: g.color }} />
                <span className="text-sm font-medium text-gray-700 flex-1">{g.label}</span>
                <span className="text-xs text-gray-400">{gd}/{gt.length}</span>
              </div>
              {gt.map((t, i) => (
                <div key={t.id} className={`flex items-start gap-3 py-2.5 ${i > 0 ? 'border-t border-gray-50' : ''}`}>
                  <Checkbox done={doneIds.has(t.id)} role={g.role} onClick={() => toggle(t.id)} />
                  <span className="text-xs text-gray-400 w-10 shrink-0 mt-0.5">{t.time}</span>
                  <div className="flex-1">
                    <div className={`text-sm ${doneIds.has(t.id) ? 'line-through text-gray-300' : 'text-gray-700'}`}>{t.name}</div>
                    {t.desc && <div className="text-xs text-gray-400 mt-0.5">{t.desc}</div>}
                  </div>
                </div>
              ))}
            </div>
          )
        })}
      </main>
    </>
  )
}
