import React, { useState } from 'react'
import { TYPES, todayStr } from '../lib'
import { api } from '../api'

export default function CreateChallengeModal({ onClose, onSaved }) {
  const [title, setTitle] = useState('')
  const [activityType, setActivityType] = useState('run')
  const [days, setDays] = useState(100)
  const [customDays, setCustomDays] = useState('')
  const [startDate, setStartDate] = useState(todayStr())
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function save() {
    setError('')
    if (!title.trim()) {
      setError('Give your resolution a title.')
      return
    }
    const finalDays = parseInt(customDays) > 0 ? parseInt(customDays) : days
    setSaving(true)
    try {
      const ch = await api.createChallenge({
        title: title.trim(), activity_type: activityType, days: finalDays, start_date: startDate,
      })
      onSaved(ch)
    } catch (e) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <button className="close-x" onClick={onClose}>&times;</button>
        <h3>Start a resolution</h3>
        <div className="sub">A shared streak challenge the whole group can join.</div>
        {error && <div className="auth-error">{error}</div>}

        <div className="field">
          <label>Title</label>
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. 100 Days of Running" />
        </div>
        <div className="field">
          <label>Activity type</label>
          <div className="type-grid">
            {TYPES.map((t) => (
              <button key={t.k} className={`type-opt ${activityType === t.k ? 'sel' : ''}`} onClick={() => setActivityType(t.k)}>{t.label}</button>
            ))}
          </div>
        </div>
        <div className="field">
          <label>Duration</label>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className={`type-opt ${days === 84 && !customDays ? 'sel' : ''}`} style={{ flex: 1 }} onClick={() => { setDays(84); setCustomDays('') }}>84 days</button>
            <button className={`type-opt ${days === 100 && !customDays ? 'sel' : ''}`} style={{ flex: 1 }} onClick={() => { setDays(100); setCustomDays('') }}>100 days</button>
          </div>
          <input type="number" min="1" placeholder="or custom day count" value={customDays} onChange={(e) => setCustomDays(e.target.value)} style={{ marginTop: 8 }} />
        </div>
        <div className="field">
          <label>Start date</label>
          <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
        </div>
        <div className="modal-actions">
          <button className="btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn-primary btn-block" onClick={save} disabled={saving}>
            {saving ? 'Launching…' : 'Launch resolution'}
          </button>
        </div>
      </div>
    </div>
  )
}
