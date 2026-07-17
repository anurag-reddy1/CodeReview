import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'

const s = {
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 },
  h1: { color: '#1f2328', fontSize: 22, fontWeight: 600 },
  btn: { background: '#1f883d', border: 'none', borderRadius: 6, padding: '8px 16px', color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer' },
  card: { background: '#ffffff', border: '1px solid #d0d7de', borderRadius: 10, padding: 20, marginBottom: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  repoName: { color: '#0969da', fontSize: 15, fontWeight: 600, textDecoration: 'none' },
  desc: { color: '#656d76', fontSize: 13, marginTop: 4 },
  owner: { color: '#656d76', fontSize: 12 },
  modal: { position: 'fixed', inset: 0, background: 'rgba(27,31,36,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 },
  modalCard: { background: '#ffffff', border: '1px solid #d0d7de', borderRadius: 12, padding: 32, width: 420 },
  label: { display: 'block', color: '#656d76', fontSize: 13, marginBottom: 4, marginTop: 12 },
  input: { width: '100%', background: '#f6f8fa', border: '1px solid #d0d7de', borderRadius: 6, padding: '8px 12px', color: '#1f2328', fontSize: 14 },
  textarea: { width: '100%', background: '#f6f8fa', border: '1px solid #d0d7de', borderRadius: 6, padding: '8px 12px', color: '#1f2328', fontSize: 14, height: 80, resize: 'vertical' },
  actions: { display: 'flex', gap: 10, marginTop: 20, justifyContent: 'flex-end' },
  cancelBtn: { background: 'transparent', border: '1px solid #d0d7de', borderRadius: 6, padding: '8px 16px', color: '#1f2328', cursor: 'pointer' },
}

export default function Repositories() {
  const [repos, setRepos] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ name: '', description: '' })
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/repositories').then(r => setRepos(r.data)).catch(() => {})
  }, [])

  const handleCreate = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const res = await api.post('/repositories', form)
      setRepos(prev => [res.data, ...prev])
      setShowModal(false)
      setForm({ name: '', description: '' })
    } catch (err) { setError(err.response?.data?.error || 'Failed to create') }
  }

  return (
    <div>
      <div style={s.header}>
        <h1 style={s.h1}>Repositories</h1>
        <button style={s.btn} onClick={() => setShowModal(true)}>New Repository</button>
      </div>
      {repos.length === 0 && <p style={{ color: '#656d76' }}>No repositories yet.</p>}
      {repos.map(repo => (
        <div key={repo._id} style={s.card}>
          <div>
            <Link to={`/repositories/${repo._id}`} style={s.repoName}>{repo.name}</Link>
            {repo.description && <div style={s.desc}>{repo.description}</div>}
            <div style={s.owner}>Owner: {repo.owner?.name}</div>
          </div>
        </div>
      ))}
      {showModal && (
        <div style={s.modal}>
          <div style={s.modalCard}>
            <h2 style={{ color: '#1f2328', marginBottom: 8 }}>New Repository</h2>
            {error && <p style={{ color: '#cf222e', fontSize: 13 }}>{error}</p>}
            <form onSubmit={handleCreate}>
              <label style={s.label}>Name *</label>
              <input style={s.input} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
              <label style={s.label}>Description</label>
              <textarea style={s.textarea} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
              <div style={s.actions}>
                <button type="button" style={s.cancelBtn} onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" style={{ ...s.btn, padding: '8px 20px' }}>Create</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
