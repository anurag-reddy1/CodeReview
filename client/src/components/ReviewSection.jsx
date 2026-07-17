import React, { useState } from 'react'

const VERDICT_COLORS = { approve: '#1a7f37', requestChanges: '#cf222e', comment: '#9a6700' }
const VERDICT_LABELS = { approve: 'Approved', requestChanges: 'Changes Requested', comment: 'Commented' }

const s = {
  header: { background: '#ffffff', borderBottom: '1px solid #d0d7de', padding: '10px 16px', color: '#1f2328', fontSize: 13, fontWeight: 600 },
  body: { padding: 16 },
  review: { marginBottom: 12, padding: 12, background: '#f6f8fa', borderRadius: 8, border: '1px solid #eaeef2' },
  reviewer: { color: '#1f2328', fontSize: 13, fontWeight: 600 },
  verdict: (v) => ({ color: VERDICT_COLORS[v], fontSize: 12, fontWeight: 600, marginLeft: 8 }),
  summary: { color: '#656d76', fontSize: 13, marginTop: 6 },
  time: { color: '#8c959f', fontSize: 11, marginTop: 4 },
  form: { marginTop: 16, borderTop: '1px solid #d0d7de', paddingTop: 16 },
  formTitle: { color: '#1f2328', fontSize: 13, fontWeight: 600, marginBottom: 12 },
  btnGroup: { display: 'flex', gap: 8, marginBottom: 12 },
  verdictBtn: (active, verdict) => ({
    flex: 1, padding: '7px 0', borderRadius: 6, border: active ? `2px solid ${VERDICT_COLORS[verdict]}` : '1px solid #d0d7de',
    background: active ? VERDICT_COLORS[verdict] + '22' : 'transparent', color: active ? VERDICT_COLORS[verdict] : '#656d76',
    fontSize: 12, fontWeight: 600, cursor: 'pointer',
  }),
  textarea: { width: '100%', background: '#f6f8fa', border: '1px solid #d0d7de', borderRadius: 6, padding: '8px 12px', color: '#1f2328', fontSize: 13, fontFamily: 'inherit', resize: 'vertical', height: 70, marginBottom: 10 },
  submitBtn: { width: '100%', background: '#1f883d', border: 'none', borderRadius: 6, padding: '8px 0', color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer' },
  err: { color: '#cf222e', fontSize: 12, marginBottom: 8 },
}

export default function ReviewSection({ reviews, onSubmit }) {
  const [verdict, setVerdict] = useState('')
  const [summary, setSummary] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!verdict) return setError('Please select a verdict')
    setError('')
    setSubmitting(true)
    try {
      await onSubmit(verdict, summary)
      setVerdict('')
      setSummary('')
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit review')
    } finally { setSubmitting(false) }
  }

  return (
    <div>
      <div style={s.header}>Reviews ({reviews.length})</div>
      <div style={s.body}>
        {reviews.map(r => (
          <div key={r._id} style={s.review}>
            <div>
              <span style={s.reviewer}>{r.reviewerId?.name}</span>
              <span style={s.verdict(r.verdict)}>{VERDICT_LABELS[r.verdict]}</span>
            </div>
            {r.summary && <div style={s.summary}>{r.summary}</div>}
            <div style={s.time}>{new Date(r.createdAt).toLocaleDateString()}</div>
          </div>
        ))}

        <form style={s.form} onSubmit={handleSubmit}>
          <div style={s.formTitle}>Submit Review</div>
          {error && <div style={s.err}>{error}</div>}
          <div style={s.btnGroup}>
            {['approve', 'requestChanges', 'comment'].map(v => (
              <button key={v} type="button" style={s.verdictBtn(verdict === v, v)} onClick={() => setVerdict(v)}>
                {VERDICT_LABELS[v]}
              </button>
            ))}
          </div>
          <textarea style={s.textarea} placeholder="Summary (optional)" value={summary} onChange={e => setSummary(e.target.value)} />
          <button style={s.submitBtn} type="submit" disabled={submitting}>{submitting ? 'Submitting...' : 'Submit Review'}</button>
        </form>
      </div>
    </div>
  )
}
