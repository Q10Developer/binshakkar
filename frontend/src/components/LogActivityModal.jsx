import React, { useState } from 'react'
import { TYPES, todayStr } from '../lib'
import { api } from '../api'

export default function LogActivityModal({ onClose, onSaved }) {
  const [type, setType] = useState('run')
  const [title, setTitle] = useState('')
  const [distance, setDistance] = useState('')
  const [duration, setDuration] = useState('')
  const [date, setDate] = useState(todayStr())
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function save() {
    setError('')
    const d = parseFloat(distance) || 0
    const dur = parseFloat(duration) || 0
    if (d <= 0 && dur <= 0) {
      setError('Add a distance or duration to log this session.')
      return
    }
    setSaving(true)
    try {
      const activity = await api.createActivity({
        type, title, distance_km: d, duration_min: dur, note, activity_date: date,
      })
      onSaved(activity)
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
        <h3>Log an activity</h3>
        <div className="sub">Add today's session to the group feed.</div>
        {error && <div className="auth-error">{error}</div>}

        <div className="field">
          <label>Type</label>
          <div className="type-grid">
            {TYPES.map((t) => (
              <button key={t.k} className={`type-opt ${type === t.k ? 'sel' : ''}`} onClick={() => setType(t.k)}>{t.label}</button>
            ))}
          </div>
        </div>
        <div className="field">
          <label>Title (optional)</label>
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Morning tempo run" />
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <div className="field" style={{ flex: 1 }}>
            <label>Distance (km)</label>
            <input type="number" min="0" step="0.1" value={distance} onChange={(e) => setDistance(e.target.value)} />
          </div>
          <div className="field" style={{ flex: 1 }}>
            <label>Duration (min)</label>
            <input type="number" min="0" step="1" value={duration} onChange={(e) => setDuration(e.target.value)} />
          </div>
        </div>
        <div className="field">
          <label>Date</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div className="field">
          <label>Notes (optional)</label>
          <textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="How did it feel?" />
        </div>
        <div className="modal-actions">
          <button className="btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn-primary btn-block" onClick={save} disabled={saving}>
            {saving ? 'Saving…' : 'Save activity'}
          </button>
        </div>
      </div>
    </div>
  )
}
