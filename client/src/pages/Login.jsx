import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

const s = {
  page: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f6f8fa' },
  card: { background: '#ffffff', border: '1px solid #d0d7de', borderRadius: 12, padding: 40, width: 380 },
  title: { color: '#1f2328', fontSize: 24, fontWeight: 600, marginBottom: 24, textAlign: 'center' },
  label: { display: 'block', color: '#656d76', fontSize: 13, marginBottom: 4 },
  input: { width: '100%', background: '#f6f8fa', border: '1px solid #d0d7de', borderRadius: 6, padding: '8px 12px', color: '#1f2328', fontSize: 14, marginBottom: 16, outline: 'none' },
  btn: { width: '100%', background: '#1f883d', border: 'none', borderRadius: 6, padding: '10px 0', color: '#fff', fontSize: 14, fontWeight: 600, cursor: 'pointer', marginTop: 8 },
  err: { color: '#cf222e', fontSize: 13, marginBottom: 12 },
  link: { color: '#0969da', textDecoration: 'none' },
  sub: { color: '#656d76', fontSize: 13, textAlign: 'center', marginTop: 16 },
}

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const nav = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(form.email, form.password)
      nav('/dashboard')
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed')
    } finally { setLoading(false) }
  }

  return (
    <div style={s.page}>
      <div style={s.card}>
        <h1 style={s.title}>Sign in to CodeReview</h1>
        {error && <div style={s.err}>{error}</div>}
        <form onSubmit={handleSubmit}>
          <label style={s.label}>Email</label>
          <input style={s.input} type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
          <label style={s.label}>Password</label>
          <input style={s.input} type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />
          <button style={s.btn} type="submit" disabled={loading}>{loading ? 'Signing in...' : 'Sign in'}</button>
        </form>
        <p style={s.sub}>New here? <Link to="/register" style={s.link}>Create an account</Link></p>
      </div>
    </div>
  )
}
