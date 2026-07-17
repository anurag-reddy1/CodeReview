import React from 'react'
import CommentThread from './CommentThread'

const s = {
  header: { background: '#ffffff', borderBottom: '1px solid #d0d7de', padding: '10px 16px', color: '#1f2328', fontSize: 13, fontWeight: 600 },
  empty: { color: '#656d76', fontSize: 13, padding: 16, textAlign: 'center' },
}

export default function CommentPanel({ comments, onResolve, onReply }) {
  const topLevel = comments.filter(c => !c.parentCommentId)
  const replies = comments.filter(c => c.parentCommentId)

  const getReplies = (commentId) => replies.filter(r => r.parentCommentId === commentId || r.parentCommentId?._id === commentId || r.parentCommentId?.toString() === commentId)

  return (
    <div>
      <div style={s.header}>Comments ({topLevel.length})</div>
      {topLevel.length === 0 ? (
        <p style={s.empty}>No comments yet. Click a line to comment.</p>
      ) : (
        topLevel.map(c => (
          <CommentThread key={c._id} comment={c} replies={getReplies(c._id)} onResolve={onResolve} onReply={onReply} />
        ))
      )}
    </div>
  )
}
