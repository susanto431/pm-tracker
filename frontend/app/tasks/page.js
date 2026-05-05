'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Navbar from '../../components/Navbar'
import { api } from '../../lib/api'

const ROLE_OPTS = [{ value: 'pm', label: 'PM' }, { value: 'ba', label: 'BA' }, { value: 'sh', label: 'PM+BA' }]
const ROLE_COLOR = { pm: '#534AB7', ba: '#0F6E56', sh: '#993C1D' }
const ROLE_BG = { pm: '#EEEDFE', ba: '#E1F5EE', sh: '#FAECE7' }
const ROLE_TEXT = { pm: '#3C3489', ba: '#085041', sh: '#712B13' }

function RoleBadge({ role }) {
  const label = role === 'pm' ? 'PM' : role === 'ba' ? 'BA' : 'PM+BA'
  return <span className="text-xs px-2 py-0.5 rounded-full font-medium shrink-0"
    style={{ background: ROLE_BG[role], color: ROLE_TEXT[role] }}>{label}</span>
}

export default function TasksPage() {
  const router = useRouter()
  const [tasks, setTasks] = useState({ templates: [], custom: [] })
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ name: '', role: 'pm', time: '09:00', desc: '' })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!localStorage.getItem('pm_token')) { router.replace('/auth'); return }
    api.tasks.all().then(t => { setTasks(t || { templates: [], custom: [] }); setLoading(false) })
  }, [])

  async function addCustom(e) {
    e.preventDefault()
    if (!form.name.trim()) return
    setSaving(true)
    const task = await api.tasks.addCustom(form)
    setTasks(prev => ({ ...prev, custom: [...prev.custom, task].sort((a, b) => a.time.localeCompare(b.time)) }))
    setForm({ name: '', role: 'pm', time: '09:00', desc: '' })
    setSaving(false)
  }

  async function delTemplate(id) {
    await api.tasks.deleteTemplate(id)
    setTasks(prev => ({ ...prev, templates: prev.templates.filter(t => t.id !== id) }))
  }

  async function delCustom(id) {
    await api.tasks.deleteCustom(id)
    setTasks(prev => ({ ...prev, custom: prev.custom.filter(t => t.id !== id) }))
  }

  async function resetDefault() {
    if (!confirm('Reset task template ke default? Task custom tidak berubah.')) return
    const res = await api.tasks.reset()
    setTasks(prev => ({ ...prev, templates: res.templates }))
  }

  if (loading) return <><Navbar /><div className="p-8 text-center text-sm text-gray-400">Memuat...</div></>

  const groups = [
    { role: 'pm', label: 'Product & Project Manager' },
    { role: 'ba', label: 'Business Analyst' },
    { role: 'sh', label: 'Kolaborasi' },
  ]

  return (
    <>
      <Navbar />
      <main className="max-w-3xl mx-auto px-4 py-6">
        <h1 className="text-xl font-medium text-gray-800 mb-5">Kelola Task</h1>

        <div className="bg-white border border-gray-100 rounded-xl p-5 mb-6">
          <div className="text-sm font-medium text-gray-700 mb-4">Tambah task custom</div>
          <form onSubmit={addCustom} className="space-y-3">
            <div className="flex gap-2 flex-wrap">
              <input required value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                placeholder="Nama task" className="flex-1 min-w-40 border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#534AB7]" />
              <select value={form.role} onChange={e => setForm(p => ({ ...p, role: e.target.value }))}
                className="border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#534AB7]">
                {ROLE_OPTS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
              <input type="time" value={form.time} onChange={e => setForm(p => ({ ...p, time: e.target.value }))}
                className="border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#534AB7] w-32" />
            </div>
            <input value={form.desc} onChange={e => setForm(p => ({ ...p, desc: e.target.value }))}
              placeholder="Deskripsi singkat (opsional)"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#534AB7]" />
            <button type="submit" disabled={saving}
              className="bg-[#534AB7] text-white px-5 py-2 rounded-lg text-sm font-medium disabled:opacity-60">
              {saving ? 'Menyimpan...' : '+ Tambah task'}
            </button>
          </form>
        </div>

        {groups.map(g => {
          const tt = tasks.templates.filter(t => t.role === g.role)
          if (tt.length === 0) return null
          return (
            <div key={g.role} className="bg-white border border-gray-100 rounded-xl p-5 mb-4">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-2 h-2 rounded-full" style={{ background: ROLE_COLOR[g.role] }} />
                <span className="text-sm font-medium text-gray-700 flex-1">{g.label} ({tt.length})</span>
                <span className="text-xs text-gray-400">Template</span>
              </div>
              {tt.map((t, i) => (
                <div key={t.id} className={`flex items-center gap-3 py-2.5 ${i > 0 ? 'border-t border-gray-50' : ''}`}>
                  <span className="text-xs text-gray-400 w-10 shrink-0">{t.time}</span>
                  <div className="flex-1">
                    <div className="text-sm text-gray-700">{t.name}</div>
                    {t.desc && <div className="text-xs text-gray-400 mt-0.5">{t.desc}</div>}
                  </div>
                  <button onClick={() => delTemplate(t.id)} className="text-xs text-gray-300 hover:text-red-400 shrink-0">hapus</button>
                </div>
              ))}
            </div>
          )
        })}

        {tasks.custom.length > 0 && (
          <div className="bg-white border border-gray-100 rounded-xl p-5 mb-4">
            <div className="text-sm font-medium text-gray-700 mb-3">Task custom ({tasks.custom.length})</div>
            {tasks.custom.map((t, i) => (
              <div key={t.id} className={`flex items-center gap-3 py-2.5 ${i > 0 ? 'border-t border-gray-50' : ''}`}>
                <span className="text-xs text-gray-400 w-10 shrink-0">{t.time}</span>
                <RoleBadge role={t.role} />
                <div className="flex-1">
                  <div className="text-sm text-gray-700">{t.name}</div>
                  {t.desc && <div className="text-xs text-gray-400 mt-0.5">{t.desc}</div>}
                </div>
                <button onClick={() => delCustom(t.id)} className="text-xs text-gray-300 hover:text-red-400 shrink-0">hapus</button>
              </div>
            ))}
          </div>
        )}

        <button onClick={resetDefault} className="text-sm text-gray-400 hover:text-gray-600 border border-gray-200 rounded-lg px-4 py-2">
          Reset ke template default
        </button>
      </main>
    </>
  )
}
