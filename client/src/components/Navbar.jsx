import React from 'react'
import { Link, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

const s = {
  nav: { background: '#ffffff', borderBottom: '1px solid #d0d7de', padding: '0 24px', display: 'flex', alignItems: 'center', gap: 24, height: 56 },
  brand: { color: '#0969da', fontWeight: 700, fontSize: 18, textDecoration: 'none' },
  link: { color: '#656d76', textDecoration: 'none', fontSize: 14 },
  btn: { marginLeft: 'auto', background: 'transparent', border: '1px solid #d0d7de', color: '#1f2328', padding: '6px 14px', borderRadius: 6, cursor: 'pointer', fontSize: 13 },
  main: { padding: '32px 24px', maxWidth: 1200, margin: '0 auto' },
  user: { color: '#656d76', fontSize: 13 },
}

export default function Navbar() {
  const { user, logout } = useAuth()
  const nav = useNavigate()
  const handleLogout = async () => { await logout(); nav('/login') }
  return (
    <>
      <nav style={s.nav}>
        <Link to="/dashboard" style={s.brand}>CodeReview</Link>
        <Link to="/dashboard" style={s.link}>Dashboard</Link>
        <Link to="/repositories" style={s.link}>Repositories</Link>
        <span style={{ ...s.user, marginLeft: 'auto' }}>{user?.name}</span>
        <button style={s.btn} onClick={handleLogout}>Logout</button>
      </nav>
      <main style={s.main}>
        <Outlet />
      </main>
    </>
  )
}
