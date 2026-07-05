export const TYPES = [
  { k: 'run', label: 'Run' },
  { k: 'ride', label: 'Ride' },
  { k: 'swim', label: 'Swim' },
  { k: 'other', label: 'Other' },
]

export function typeLabel(k) {
  return (TYPES.find((t) => t.k === k) || TYPES[3]).label
}

export function initials(name) {
  return (name || '')
    .trim()
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

export function todayStr() {
  return new Date().toISOString().slice(0, 10)
}

export function fmtDate(d) {
  const dt = new Date(d + 'T00:00:00')
  return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export function fmtDuration(mins) {
  mins = Number(mins)
  const h = Math.floor(mins / 60)
  const m = Math.round(mins % 60)
  return h > 0 ? `${h}h ${m}m` : `${m}m`
}

export function fmtPace(distanceKm, durationMin) {
  if (!distanceKm) return '--'
  const paceMin = durationMin / distanceKm
  const m = Math.floor(paceMin)
  const s = Math.round((paceMin - m) * 60)
  return `${m}:${String(s).padStart(2, '0')} /km`
}
