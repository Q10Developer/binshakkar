import React, { useEffect, useState } from 'react'
import { api } from '../api'
import { initials } from '../lib'

export default function Leaderboard() {
  const [filter, setFilter] = useState('all')
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    api.getLeaderboard(filter).then((data) => { setRows(data); setLoading(false) })
  }, [filter])

  return (
    <>
      <div className="section-title"><h2>Leaderboard</h2></div>
      <div className="filter-row">
        <button className={`filter-pill ${filter === 'week' ? 'active' : ''}`} onClick={() => setFilter('week')}>This week</button>
        <button className={`filter-pill ${filter === 'month' ? 'active' : ''}`} onClick={() => setFilter('month')}>This month</button>
        <button className={`filter-pill ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>All time</button>
      </div>
      <div className="card">
        {loading ? (
          <div style={{ padding: 12, color: 'var(--slate)', fontSize: 13 }}>Loading…</div>
        ) : rows.length === 0 ? (
          <div className="empty">No activity yet for this period.</div>
        ) : (
          rows.map((r, i) => (
            <div className="lb-row" key={r.user_id}>
              <div className="lb-rank">{i + 1}</div>
              <span className="avatar" style={{ background: r.avatar_color, width: 26, height: 26, fontSize: 10 }}>{initials(r.name)}</span>
              <div className="lb-name">{r.name}</div>
              <div className="lb-val mono">{r.total_km.toFixed(1)} km</div>
            </div>
          ))
        )}
      </div>
    </>
  )
}
