import React from 'react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../AuthContext'
import { initials } from '../lib'

export default function Shell({ children, onLogActivity, streak }) {
  const { user, logout } = useAuth()

  return (
    <div className="app-shell">
      <div className="topbar">
        <div className="brand">
          <div className="brand-mark">
            <img src="https://binshakkar.com/wp-content/uploads/2024/02/cropped-3-3.png" alt="Binshakkar" />
          </div>
          <div>
            <div className="brand-name display">BINSHAKKAR</div>
            <div className="brand-sub">group training log</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button className="btn-primary" onClick={onLogActivity}>+ Log activity</button>
          <div className="me-chip">
            <span className="avatar" style={{ background: user?.avatar_color }}>{initials(user?.name)}</span>
            <span>
              <div className="me-chip-name">{user?.name}</div>
              <button className="me-chip-switch" onClick={logout}>log out</button>
            </span>
          </div>
        </div>
      </div>

      <div className="layout">
        <div className="rail rail-left">
          <NavLink to="/app/feed" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>Feed</NavLink>
          <NavLink to="/app/challenges" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>Challenges</NavLink>
          <NavLink to="/app/leaderboard" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>Leaderboard</NavLink>
          <div style={{ marginTop: 24, paddingTop: 16, borderTop: '1px solid var(--line)' }}>
            <div style={{ fontSize: 11, color: 'var(--slate)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>Your streak</div>
            <div className="display" style={{ fontSize: 28 }}>
              {streak}<span style={{ fontSize: 13, color: 'var(--slate)', fontFamily: 'Inter', fontWeight: 600 }}> days</span>
            </div>
          </div>
        </div>

        <div className="main">{children}</div>

        <div className="rail rail-right" />
      </div>
    </div>
  )
}
