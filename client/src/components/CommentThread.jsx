import React, { useState } from 'react'

const s = {
  thread: { borderBottom: '1px solid #eaeef2', padding: '12px 16px' },
  comment: { marginBottom: 10 },
  authorRow: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 },
  author: { color: '#0969da', fontSize: 12, fontWeight: 600 },
  time: { color: '#8c959f', fontSize: 11 },
  resolved: { color: '#1a7f37', fontSize: 11, marginLeft: 'auto' },
  content: { color: '#1f2328', fontSize: 13, lineHeight: 1.5 },
  lineTag: { background: '#ddf4ff', color: '#0969da', borderRadius: 4, padding: '1px 6px', fontSize: 11, marginRight: 6 },
  replyBtn: { background: 'transparent', border: 'none', color: '#0969da', fontSize: 12, cursor: 'pointer', padding: 0, marginTop: 4 },
  resolveBtn: { background: 'transparent', border: 'none', color: '#656d76', fontSize: 12, cursor: 'pointer', padding: 0, marginTop: 4, marginLeft: 12 },
  replies: { marginLeft: 20, borderLeft: '2px solid #eaeef2', paddingLeft: 12, marginTop: 8 },
  textarea: { width: '100%', background: '#f6f8fa', border: '1px solid #d0d7de', borderRadius: 6, padding: '6px 10px', color: '#1f2328', fontSize: 12, fontFamily: 'inherit', resize: 'vertical', height: 56, marginTop: 8 },
  addBtn: { background: '#1f883d', border: 'none', borderRadius: 6, padding: '4px 12px', color: '#fff', fontSize: 12, cursor: 'pointer', marginTop: 6 },
}

export default function CommentThread({ comment, replies, onResolve, onReply }) {
  const [showReply, setShowReply] = useState(false)
  const [replyText, setReplyText] = useState('')

  const handleReply = async () => {
    if (!replyText.trim()) return
    await onReply(comment.lineNumber, replyText.trim(), comment._id)
    setReplyText('')
    setShowReply(false)
  }

  return (
    <div style={s.thread}>
      <div style={s.comment}>
        <div style={s.authorRow}>
          <span style={s.lineTag}>L{comment.lineNumber}</span>
          <span style={s.author}>{comment.authorId?.name}</span>
          <span style={s.time}>{new Date(comment.createdAt).toLocaleDateString()}</span>
          {comment.status === 'resolved' && <span style={s.resolved}>✓ Resolved</span>}
        </div>
        <div style={s.content}>{comment.content}</div>
        <div>
          <button style={s.replyBtn} onClick={() => setShowReply(!showReply)}>Reply</button>
          {comment.status === 'open' && (
            <button style={s.resolveBtn} onClick={() => onResolve(comment._id)}>Resolve</button>
          )}
        </div>
      </div>
      {replies?.length > 0 && (
        <div style={s.replies}>
          {replies.map(r => (
            <div key={r._id} style={{ marginBottom: 8 }}>
              <div style={s.authorRow}>
                <span style={s.author}>{r.authorId?.name}</span>
                <span style={s.time}>{new Date(r.createdAt).toLocaleDateString()}</span>
              </div>
              <div style={s.content}>{r.content}</div>
            </div>
          ))}
        </div>
      )}
      {showReply && (
        <div>
          <textarea style={s.textarea} placeholder="Write a reply..." value={replyText} onChange={e => setReplyText(e.target.value)} autoFocus />
          <button style={s.addBtn} onClick={handleReply}>Reply</button>
        </div>
      )}
    </div>
  )
}
