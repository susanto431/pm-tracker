const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

function getToken() {
  if (typeof window === 'undefined') return null
  return localStorage.getItem('pm_token')
}

async function apiFetch(path, options = {}) {
  const token = getToken()
  const res = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })
  if (res.status === 401) {
    localStorage.removeItem('pm_token')
    window.location.href = '/auth'
    return null
  }
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.error || 'Request gagal')
  }
  return res.json()
}

export const api = {
  auth: {
    request: (email) => apiFetch('/api/auth/request', { method: 'POST', body: JSON.stringify({ email }) }),
    verify: (token) => apiFetch('/api/auth/verify', { method: 'POST', body: JSON.stringify({ token }) }),
    me: () => apiFetch('/api/auth/me'),
  },
  tasks: {
    all: () => apiFetch('/api/tasks'),
    addTemplate: (data) => apiFetch('/api/tasks/template', { method: 'POST', body: JSON.stringify(data) }),
    deleteTemplate: (id) => apiFetch(`/api/tasks/template/${id}`, { method: 'DELETE' }),
    addCustom: (data) => apiFetch('/api/tasks/custom', { method: 'POST', body: JSON.stringify(data) }),
    deleteCustom: (id) => apiFetch(`/api/tasks/custom/${id}`, { method: 'DELETE' }),
    reset: () => apiFetch('/api/tasks/reset', { method: 'POST' }),
  },
  checks: {
    get: (date) => apiFetch(`/api/checks/${date}`),
    toggle: (date, taskId, done) => apiFetch('/api/checks/toggle', { method: 'POST', body: JSON.stringify({ date, taskId, done }) }),
    history: () => apiFetch('/api/checks/history/all'),
  },
}

export function todayKey() {
  return new Date().toISOString().slice(0, 10)
}

export function formatDate(k) {
  const d = new Date(k + 'T00:00:00')
  return d.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
}
