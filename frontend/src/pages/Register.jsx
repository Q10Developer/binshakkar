import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../AuthContext'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setError('')
    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    setBusy(true)
    try {
      await register(name, email, password)
      navigate('/app/feed')
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-box">
        <div className="brand" style={{ marginBottom: 22, justifyContent: 'center' }}>
          <div className="brand-mark">
            <img src="https://binshakkar.com/wp-content/uploads/2024/02/cropped-3-3.png" alt="Binshakkar" />
          </div>
          <div>
            <div className="brand-name display" style={{ fontSize: 20 }}>BINSHAKKAR</div>
            <div className="brand-sub">group training log</div>
          </div>
        </div>
        <div className="auth-card">
          <div className="auth-brandline">
            Companion app for the <a href="https://binshakkar.com" target="_blank" rel="noopener noreferrer">binshakkar.com</a>&nbsp;community
          </div>
          <div className="auth-tabs">
            <Link to="/login" className="auth-tab" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Log in</Link>
            <button className="auth-tab active">Create account</button>
          </div>
          {error && <div className="auth-error">{error}</div>}
          <form onSubmit={submit}>
            <div className="field">
              <label>Full name</label>
              <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Aarav Shetty" />
            </div>
            <div className="field">
              <label>Email</label>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            </div>
            <div className="field">
              <label>Password</label>
              <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Choose a password" />
            </div>
            <button className="btn-primary btn-block" disabled={busy}>{busy ? 'Creating account…' : 'Create account & join group'}</button>
          </form>
        </div>
      </div>
    </div>
  )
}
