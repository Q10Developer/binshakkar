import React from 'react'
import { Link } from 'react-router-dom'

const TEAM = [
  {
    name: 'Subodh Gadgil',
    role: 'CEO & Founder',
    photo: 'https://binshakkar.com/wp-content/uploads/2024/02/Subhod-Gadgil-2024.jpg',
    bio: 'A business consultant by trade, Subodh started #BinShakkar to prove that a healthy lifestyle and a healthy business go hand in hand.',
  },
  {
    name: 'Astha Deshmukh',
    role: 'CTO & Founder',
    photo: 'https://binshakkar.com/wp-content/uploads/2024/02/Astha-Deshmukh-2024.jpg',
    bio: "Astha leads tech at #BinShakkar, building the tools that make it easier for members to build and keep healthy habits.",
  },
  {
    name: 'Dhiraj Bajwa',
    role: 'CMO',
    photo: 'https://binshakkar.com/wp-content/uploads/2024/02/Dhiraj-Bajwa-2024.jpg',
    bio: 'A healthcare professional with 8+ years in the field, Dhiraj champions sustainable living and positive lifestyle change.',
  },
]

const ACTIVITY_TYPES = [
  { icon: <IconRun />, label: 'Run', copy: 'Log every kilometre, from a 5K shakeout to marathon training blocks.' },
  { icon: <IconRide />, label: 'Ride', copy: 'Road, gravel, or trainer sessions — distance and time, tracked either way.' },
  { icon: <IconSwim />, label: 'Swim', copy: 'Pool laps or open water, logged alongside the rest of the group.' },
  { icon: <IconBolt />, label: 'Other', copy: 'Yoga, strength, hikes, or anything else that keeps the streak alive.' },
]

function IconRun() {
  return (
    <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="16.5" cy="4.5" r="1.8" fill="currentColor" stroke="none" />
      <path d="M13 8l2.2 2.5 3.3 1.1M9 21l2.6-5.4 2-2M6.5 15.5L9 13l2.6-4.2L15.2 10.5 18 15" />
    </svg>
  )
}
function IconRide() {
  return (
    <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="5.5" cy="17.5" r="3.2" />
      <circle cx="18.5" cy="17.5" r="3.2" />
      <path d="M5.5 17.5L9 10h5l3.5 7.5M9 10l2-3h3M9 10l3 4h4.5" />
    </svg>
  )
}
function IconSwim() {
  return (
    <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 18c1.5 1.2 3 1.2 4.5 0s3-1.2 4.5 0 3 1.2 4.5 0 3-1.2 4.5 0" />
      <path d="M7 12l7-4 4 3-2 2M14.5 8.5L12 11" />
      <circle cx="17" cy="6.5" r="1.6" fill="currentColor" stroke="none" />
    </svg>
  )
}
function IconBolt() {
  return (
    <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M13 2L4 14h6l-1 8 9-12h-6l1-8z" />
    </svg>
  )
}

export default function Landing() {
  return (
    <div className="app-shell">
      <nav className="landing-nav">
        <div className="brand">
          <div className="brand-mark">
            <img src="https://binshakkar.com/wp-content/uploads/2024/02/cropped-3-3.png" alt="Binshakkar" />
          </div>
          <div>
            <div className="brand-name display" style={{ fontSize: 18 }}>BINSHAKKAR</div>
            <div className="brand-sub">group training log</div>
          </div>
        </div>
        <div className="links mobile-hide">
          <a href="https://binshakkar.com/blogs/" target="_blank" rel="noreferrer">Blogs</a>
          <a href="https://binshakkar.com/community/" target="_blank" rel="noreferrer">Community</a>
          <a href="https://binshakkar.com/events-2/" target="_blank" rel="noreferrer">Events</a>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Link to="/login" className="btn-ghost">Log in</Link>
          <Link to="/register" className="btn-primary">Join free</Link>
        </div>
      </nav>

      <header className="hero">
        <div className="hero-copy">
          <div className="hero-eyebrow">#BinShakkar training log</div>
          <h1 className="display">
            Show up.<br />
            Log it.<br />
            <span className="hero-accent">Don't break the streak.</span>
          </h1>
          <p>
            The #BinShakkar community fights lifestyle disorders with knowledge, support, and
            movement. This is the group's own training log — log every run, ride, or swim,
            start an 84 or 100-day resolution, and keep each other honest.
          </p>
          <div className="hero-cta">
            <Link to="/register" className="btn-primary">Create your account</Link>
            <a href="https://binshakkar.com" target="_blank" rel="noreferrer" className="btn-ghost">Visit binshakkar.com</a>
          </div>
        </div>
        <div className="hero-visual">
          <div className="hero-image-frame">
            <img
              src="https://binshakkar.com/wp-content/uploads/2024/03/business-3695073_1280-1024x682.jpg"
              alt="Binshakkar community training together"
            />
          </div>
          <div className="hero-float-card">
            <div className="n display">100</div>
            <div className="l">day resolutions</div>
          </div>
        </div>
      </header>

      <section className="activity-strip">
        <div className="activity-strip-inner">
          {ACTIVITY_TYPES.map((a) => (
            <div className="activity-tile" key={a.label}>
              <div className="activity-icon">{a.icon}</div>
              <div className="activity-label">{a.label}</div>
              <div className="activity-copy">{a.copy}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <h2>Built on what #BinShakkar stands for</h2>
        <p className="lede">
          #BinShakkar exists so people combating lifestyle disease have a community, not just
          information. This app is the group's tool for turning that support into daily
          action &mdash; every logged run, ride, or swim keeps the streak, and the group, alive.
        </p>
        <div className="stat-row">
          <div className="stat-card">
            <div className="stat-n display">84 / 100</div>
            <div className="stat-l">day resolutions</div>
          </div>
          <div className="stat-card">
            <div className="stat-n display">Kudos</div>
            <div className="stat-l">on every check-in</div>
          </div>
          <div className="stat-card">
            <div className="stat-n display">Live</div>
            <div className="stat-l">group leaderboard</div>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <h2>Meet the team</h2>
        <p className="lede">The people behind #BinShakkar.</p>
        <div className="team-grid">
          {TEAM.map((t) => (
            <div className="team-card" key={t.name}>
              <div className="team-photo-frame">
                <img src={t.photo} alt={t.name} loading="lazy" />
              </div>
              <div className="body">
                <h3>{t.name}</h3>
                <div className="role">{t.role}</div>
                <p>{t.bio}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="cta-banner">
        <div className="cta-banner-inner">
          <h2 className="display" style={{ margin: 0 }}>Ready to log your first session?</h2>
          <Link to="/register" className="btn-primary">Join free</Link>
        </div>
      </section>

      <footer className="footer">
        © {new Date().getFullYear()} Binshakkar · <a href="https://binshakkar.com" target="_blank" rel="noreferrer">binshakkar.com</a>
      </footer>
    </div>
  )
}
