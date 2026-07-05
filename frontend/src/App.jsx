import React, { useEffect, useState } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './AuthContext'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Register from './pages/Register'
import Feed from './pages/Feed'
import Challenges from './pages/Challenges'
import Leaderboard from './pages/Leaderboard'
import Shell from './components/Shell'
import LogActivityModal from './components/LogActivityModal'

function computeStreak(activities, userId) {
  const dates = new Set(activities.filter((a) => a.user_id === userId).map((a) => a.activity_date))
  let streak = 0
  const cursor = new Date()
  const todayStr = cursor.toISOString().slice(0, 10)
  if (!dates.has(todayStr)) cursor.setDate(cursor.getDate() - 1)
  while (true) {
    const ds = cursor.toISOString().slice(0, 10)
    if (dates.has(ds)) {
      streak++
      cursor.setDate(cursor.getDate() - 1)
    } else break
  }
  return streak
}

function AuthedApp() {
  const { user } = useAuth()
  const [activities, setActivities] = useState([])
  const [challenges, setChallenges] = useState([])
  const [showLog, setShowLog] = useState(false)

  const streak = computeStreak(activities, user?.id)

  return (
    <Shell onLogActivity={() => setShowLog(true)} streak={streak}>
      <Routes>
        <Route path="feed" element={<Feed activities={activities} setActivities={setActivities} challengeCount={challenges.length} />} />
        <Route path="challenges" element={<Challenges challenges={challenges} setChallenges={setChallenges} />} />
        <Route path="leaderboard" element={<Leaderboard />} />
        <Route path="*" element={<Navigate to="feed" replace />} />
      </Routes>

      {showLog && (
        <LogActivityModal
          onClose={() => setShowLog(false)}
          onSaved={(activity) => { setActivities((prev) => [activity, ...prev]); setShowLog(false) }}
        />
      )}
    </Shell>
  )
}

function RequireAuth({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div style={{ padding: 60, textAlign: 'center', color: '#6B7270' }}>Loading…</div>
  if (!user) return <Navigate to="/login" replace />
  return children
}

function RedirectIfAuthed({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div style={{ padding: 60, textAlign: 'center', color: '#6B7270' }}>Loading…</div>
  if (user) return <Navigate to="/app/feed" replace />
  return children
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<RedirectIfAuthed><Login /></RedirectIfAuthed>} />
        <Route path="/register" element={<RedirectIfAuthed><Register /></RedirectIfAuthed>} />
        <Route path="/app/*" element={<RequireAuth><AuthedApp /></RequireAuth>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  )
}
