import React, { useEffect, useState } from 'react'
import { api } from '../api'
import { typeLabel, fmtDate, todayStr } from '../lib'
import CreateChallengeModal from '../components/CreateChallengeModal'

function ringMetrics(pct, size) {
  const r = size / 2 - 6
  const c = 2 * Math.PI * r
  const dash = c * Math.min(pct, 1)
  return { r, c, dash, cx: size / 2, cy: size / 2 }
}

function ChallengeCard({ ch, onJoin, onMarkToday }) {
  const pct = Math.min(ch.my_completed_days / ch.days, 1)
  const { r, c, dash, cx, cy } = ringMetrics(pct, 96)
  const dayIndex = Math.min(
    Math.max(1, Math.floor((new Date(todayStr()) - new Date(ch.start_date)) / 86400000) + 1),
    ch.days
  )
  const leaderStr = ch.leaderboard
    .slice(0, 3)
    .map((r) => `${r.name.split(' ')[0]} ${r.completed_days}`)
    .join(' · ')

  return (
    <div className="challenge-card">
      <div className="ring-wrap">
        <svg viewBox="0 0 96 96">
          <circle cx={cx} cy={cy} r={r} fill="none" stroke="#DEDCD1" strokeWidth="7" />
          <circle cx={cx} cy={cy} r={r} fill="none" stroke={pct >= 1 ? '#C6FF3D' : '#14181A'} strokeWidth="7" strokeLinecap="round" strokeDasharray={`${dash} ${c}`} />
        </svg>
        <div className="ring-center">
          <div className="num mono">{ch.my_completed_days}/{ch.days}</div>
          <div className="lbl">days</div>
        </div>
      </div>
      <div>
        <h3 className="ch-title">{ch.title}</h3>
        <div className="ch-meta">{typeLabel(ch.activity_type)} · <b>{ch.days}-day</b> resolution · day {dayIndex} of {ch.days} · started {fmtDate(ch.start_date)}</div>
        {leaderStr && <div className="ch-meta">Leading: {leaderStr}</div>}
        <div className="ch-actions">
          {!ch.joined && <button className="btn-primary btn-small" onClick={() => onJoin(ch.id)}>Join resolution</button>}
          {ch.joined && <MarkTodayButton ch={ch} onMarkToday={onMarkToday} />}
          <span style={{ fontSize: 11, color: 'var(--slate)' }}>{ch.participant_count} joined</span>
        </div>
      </div>
    </div>
  )
}

function MarkTodayButton({ ch, onMarkToday }) {
  // We don't track "done today" server-side separately from completed_days count,
  // so we infer from the fact the endpoint is idempotent per day.
  return (
    <button className="btn-ember btn-small" onClick={() => onMarkToday(ch.id)}>Mark today done</button>
  )
}

export default function Challenges({ challenges, setChallenges }) {
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)

  useEffect(() => {
    api.getChallenges().then((data) => { setChallenges(data); setLoading(false) })
  }, [])

  async function join(id) {
    const updated = await api.joinChallenge(id)
    setChallenges((prev) => prev.map((c) => (c.id === id ? updated : c)))
  }

  async function markToday(id) {
    const updated = await api.markToday(id)
    setChallenges((prev) => prev.map((c) => (c.id === id ? updated : c)))
  }

  return (
    <>
      <div className="section-title">
        <h2>Group resolutions</h2>
        <button className="btn-primary" onClick={() => setShowCreate(true)}>+ New resolution</button>
      </div>

      {loading ? (
        <div className="empty">Loading resolutions…</div>
      ) : challenges.length === 0 ? (
        <div className="empty"><b>No resolutions running.</b>Start an 84 or 100-day streak and rally the group.</div>
      ) : (
        challenges.map((ch) => (
          <ChallengeCard key={ch.id} ch={ch} onJoin={join} onMarkToday={markToday} />
        ))
      )}

      {showCreate && (
        <CreateChallengeModal
          onClose={() => setShowCreate(false)}
          onSaved={(ch) => { setChallenges((prev) => [ch, ...prev]); setShowCreate(false) }}
        />
      )}
    </>
  )
}
