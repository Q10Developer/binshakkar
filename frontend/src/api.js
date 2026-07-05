const API_BASE = import.meta.env.VITE_API_URL || '/api'

function authHeaders() {
  const token = localStorage.getItem('bsk_token')
  return token ? { Authorization: `Bearer ${token}` } : {}
}

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders(),
      ...(options.headers || {}),
    },
  })
  if (!res.ok) {
    let detail = 'Something went wrong. Please try again.'
    try {
      const body = await res.json()
      detail = body.detail || detail
    } catch (_) {}
    throw new Error(detail)
  }
  if (res.status === 204) return null
  return res.json()
}

export const api = {
  register: (payload) => request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) => request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  me: () => request('/auth/me'),

  getActivities: () => request('/activities'),
  createActivity: (payload) => request('/activities', { method: 'POST', body: JSON.stringify(payload) }),
  toggleKudos: (id) => request(`/activities/${id}/kudos`, { method: 'POST' }),
  getLeaderboard: (period) => request(`/leaderboard?period=${period}`),

  getChallenges: () => request('/challenges'),
  createChallenge: (payload) => request('/challenges', { method: 'POST', body: JSON.stringify(payload) }),
  joinChallenge: (id) => request(`/challenges/${id}/join`, { method: 'POST' }),
  markToday: (id) => request(`/challenges/${id}/complete`, { method: 'POST' }),
}
