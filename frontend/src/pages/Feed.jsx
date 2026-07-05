import React, { useEffect, useMemo, useState } from 'react'
import { api } from '../api'
import { useAuth } from '../AuthContext'
import { typeLabel, fmtDate, fmtDuration, fmtPace, initials } from '../lib'

export default function Feed({ activities, setActivities, challengeCount }) {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.getActivities().then((data) => { setActivities(data); setLoading(false) })
  }, [])

  const pulse = useMemo(() => {
    const weekStart = new Date()
    const day = weekStart.getDay()
    weekStart.setDate(weekStart.getDate() - (day === 0 ? 6 : day - 1))
    const wk = weekStart.toISOString().slice(0, 10)

    const weekActs = activities.filter((a) => a.activity_date >= wk)
    const km = weekActs.reduce((s, a) => s + Number(a.distance_km || 0), 0)
    const activeMembers = new Set(weekActs.map((a) => a.user_id)).size
    return { km, activeMembers, count: weekActs.length }
  }, [activities])

  async function toggleKudos(id) {
    const updated = await api.toggleKudos(id)
    setActivities((prev) => prev.map((a) => (a.id === id ? updated : a)))
  }

  const sorted = [...activities].sort((a, b) => b.activity_date.localeCompare(a.activity_date))

  return (
    <>
      <div className="pulse">
        <div className="pulse-item">
          <div className="pulse-label">Group this week</div>
          <div className="pulse-value display">{pulse.km.toFixed(1)}<span className="unit">km logged</span></div>
        </div>
        <div className="pulse-item">
          <div className="pulse-label">Active members</div>
          <div className="pulse-value display">{pulse.activeMembers}</div>
        </div>
        <div className="pulse-item">
          <div className="pulse-label">Check-ins</div>
          <div className="pulse-value display">{pulse.count}</div>
        </div>
        <div className="pulse-item">
          <div className="pulse-label">Live resolutions</div>
          <div className="pulse-value display">{challengeCount}</div>
        </div>
      </div>

      <div className="section-title"><h2>Group feed</h2></div>

      {loading ? (
        <div className="empty">Loading feed…</div>
      ) : sorted.length === 0 ? (
        <div className="empty"><b>No laps logged yet.</b>Be the first to check in on today's session.</div>
      ) : (
        sorted.map((a) => (
          <div className="card" key={a.id}>
            <div className="act-head">
              <span className="avatar" style={{ background: a.user_avatar_color }}>{initials(a.user_name)}</span>
              <div>
                <div className="act-who">{a.user_name}</div>
                <div className="act-when">{fmtDate(a.activity_date)}</div>
              </div>
              <span className="act-type-badge">{typeLabel(a.type)}</span>
            </div>
            <p className="act-title">{a.title || `${typeLabel(a.type)} session`}</p>
            <div className="act-stats">
              <div><div className="act-stat-label">Distance</div><div className="act-stat-value mono">{Number(a.distance_km).toFixed(1)} km</div></div>
              <div><div className="act-stat-label">Time</div><div className="act-stat-value mono">{fmtDuration(a.duration_min)}</div></div>
              <div><div className="act-stat-label">Pace</div><div className="act-stat-value mono">{fmtPace(a.distance_km, a.duration_min)}</div></div>
            </div>
            {a.note && <p className="act-note">{a.note}</p>}
            <div className="act-foot">
              <button className={`kudos-btn ${a.kudos_given_by_me ? 'given' : ''}`} onClick={() => toggleKudos(a.id)}>
                🔥 {a.kudos_count > 0 ? a.kudos_count : ''} Kudos
              </button>
            </div>
          </div>
        ))
      )}
    </>
  )
}
