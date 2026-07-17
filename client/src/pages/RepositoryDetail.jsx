import React, { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { usePullRequest } from '../hooks/usePullRequest'

const STATUS_COLORS = { open: '#0969da', inReview: '#9a6700', approved: '#1a7f37', rejected: '#cf222e' }

const s = {
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 },
  h1: { color: '#1f2328', fontSize: 22, fontWeight: 600 },
  btn: { background: '#1f883d', border: 'none', borderRadius: 6, padding: '8px 16px', color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer' },
  card: { background: '#ffffff', border: '1px solid #d0d7de', borderRadius: 10, padding: 20, marginBottom: 10 },
  prTitle: { color: '#0969da', fontSize: 15, fontWeight: 600, textDecoration: 'none' },
  badge: (status) => ({ background: STATUS_COLORS[status] + '22', color: STATUS_COLORS[status], border: `1px solid ${STATUS_COLORS[status]}44`, borderRadius: 20, padding: '2px 10px', fontSize: 11, fontWeight: 600 }),
  meta: { color: '#656d76', fontSize: 12, marginTop: 6 },
  modal: { position: 'fixed', inset: 0, background: 'rgba(27,31,36,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 },
  modalCard: { background: '#ffffff', border: '1px solid #d0d7de', borderRadius: 12, padding: 32, width: 520 },
  label: { display: 'block', color: '#656d76', fontSize: 13, marginBottom: 4, marginTop: 12 },
  input: { width: '100%', background: '#f6f8fa', border: '1px solid #d0d7de', borderRadius: 6, padding: '8px 12px', color: '#1f2328', fontSize: 14 },
  textarea: { width: '100%', background: '#f6f8fa', border: '1px solid #d0d7de', borderRadius: 6, padding: '8px 12px', color: '#1f2328', fontSize: 14, height: 80, resize: 'vertical', fontFamily: 'monospace' },
  actions: { display: 'flex', gap: 10, marginTop: 20, justifyContent: 'flex-end' },
  cancelBtn: { background: 'transparent', border: '1px solid #d0d7de', borderRadius: 6, padding: '8px 16px', color: '#1f2328', cursor: 'pointer' },
}

export default function RepositoryDetail() {
  const { id } = useParams()
  const { pullRequests, loading, error, createPullRequest } = usePullRequest(id, null)
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ title: '', description: '', codeContent: '' })
  const [formError, setFormError] = useState('')

  const handleCreate = async (e) => {
    e.preventDefault()
    setFormError('')
    try {
      await createPullRequest(form)
      setShowModal(false)
      setForm({ title: '', description: '', codeContent: '' })
    } catch (err) { setFormError(err.response?.data?.error || 'Failed to create') }
  }

  if (loading) return <p style={{ color: '#656d76' }}>Loading...</p>
  if (error) return <p style={{ color: '#cf222e' }}>{error}</p>

  return (
    <div>
      <div style={s.header}>
        <h1 style={s.h1}>Pull Requests</h1>
        <button style={s.btn} onClick={() => setShowModal(true)}>New Pull Request</button>
      </div>
      {pullRequests.length === 0 && <p style={{ color: '#656d76' }}>No pull requests yet.</p>}
      {pullRequests.map(pr => (
        <div key={pr._id} style={{ ...s.card, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <Link to={`/repositories/${id}/pullrequests/${pr._id}`} style={s.prTitle}>{pr.title}</Link>
            <div style={s.meta}>by {pr.authorId?.name} · {new Date(pr.createdAt).toLocaleDateString()}</div>
          </div>
          <span style={s.badge(pr.status)}>{pr.status}</span>
        </div>
      ))}
      {showModal && (
        <div style={s.modal}>
          <div style={s.modalCard}>
            <h2 style={{ color: '#1f2328', marginBottom: 8 }}>New Pull Request</h2>
            {formError && <p style={{ color: '#cf222e', fontSize: 13 }}>{formError}</p>}
            <form onSubmit={handleCreate}>
              <label style={s.label}>Title *</label>
              <input style={s.input} value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
              <label style={s.label}>Description</label>
              <textarea style={{ ...s.textarea, fontFamily: 'inherit' }} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
              <label style={s.label}>Code Content *</label>
              <textarea style={{ ...s.textarea, height: 200 }} value={form.codeContent} onChange={e => setForm({ ...form, codeContent: e.target.value })} required placeholder="Paste your code here..." />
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
