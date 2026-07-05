import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../AuthContext'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      await login(email, password)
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
            <button className="auth-tab active">Log in</button>
            <Link to="/register" className="auth-tab" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Create account</Link>
          </div>
          {error && <div className="auth-error">{error}</div>}
          <form onSubmit={submit}>
            <div className="field">
              <label>Email</label>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            </div>
            <div className="field">
              <label>Password</label>
              <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Your password" />
            </div>
            <button className="btn-primary btn-block" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
          </form>
          <p className="auth-note">This account is specific to the group training app and isn't the same login as your binshakkar.com community profile.</p>
        </div>
      </div>
    </div>
  )
}
