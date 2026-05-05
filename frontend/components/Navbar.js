'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'

const links = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/checklist', label: 'Checklist' },
  { href: '/history', label: 'Riwayat' },
  { href: '/tasks', label: 'Kelola Task' },
]

export default function Navbar() {
  const path = usePathname()
  const router = useRouter()

  function logout() {
    localStorage.removeItem('pm_token')
    localStorage.removeItem('pm_user')
    router.push('/auth')
  }

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-10">
      <div className="max-w-3xl mx-auto px-4 flex items-center gap-1 h-14">
        <span className="font-medium text-sm text-[#534AB7] mr-4 shrink-0">PM & BA</span>
        <div className="flex gap-1 flex-1 overflow-x-auto">
          {links.map(l => (
            <Link key={l.href} href={l.href}
              className={`px-3 py-1.5 rounded-lg text-sm whitespace-nowrap transition-colors ${
                path === l.href
                  ? 'bg-[#EEEDFE] text-[#3C3489] font-medium'
                  : 'text-gray-500 hover:bg-gray-100'
              }`}>
              {l.label}
            </Link>
          ))}
        </div>
        <button onClick={logout} className="ml-2 text-xs text-gray-400 hover:text-gray-600 shrink-0">Keluar</button>
      </div>
    </nav>
  )
}
