import React, { createContext, useContext, useEffect, useState } from 'react'
import { api } from './api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('bsk_token')
    if (!token) { setLoading(false); return }
    api.me()
      .then(setUser)
      .catch(() => { localStorage.removeItem('bsk_token') })
      .finally(() => setLoading(false))
  }, [])

  async function login(email, password) {
    const data = await api.login({ email, password })
    localStorage.setItem('bsk_token', data.access_token)
    setUser(data.user)
  }

  async function register(name, email, password) {
    const data = await api.register({ name, email, password })
    localStorage.setItem('bsk_token', data.access_token)
    setUser(data.user)
  }

  function logout() {
    localStorage.removeItem('bsk_token')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
