import React, { useState, useCallback } from 'react'
import { useParams } from 'react-router-dom'
import { usePullRequest } from '../hooks/usePullRequest'
import { useComments } from '../hooks/useComments'
import { useReviews } from '../hooks/useReviews'
import { usePullRequestSocket } from '../hooks/usePullRequestSocket'
import CodeViewer from '../components/CodeViewer'
import CommentPanel from '../components/CommentPanel'
import ReviewSection from '../components/ReviewSection'

const STATUS_COLORS = { open: '#0969da', inReview: '#9a6700', approved: '#1a7f37', rejected: '#cf222e' }

const s = {
  header: { marginBottom: 20 },
  title: { color: '#1f2328', fontSize: 20, fontWeight: 600 },
  titleRow: { display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  meta: { color: '#656d76', fontSize: 13, marginTop: 6, display: 'flex', alignItems: 'center', gap: 12 },
  badge: (status) => ({ background: STATUS_COLORS[status] + '22', color: STATUS_COLORS[status], border: `1px solid ${STATUS_COLORS[status]}44`, borderRadius: 20, padding: '2px 10px', fontSize: 11, fontWeight: 600 }),
  layout: { display: 'grid', gridTemplateColumns: '1fr 380px', gap: 16, alignItems: 'start' },
  panel: { background: '#ffffff', border: '1px solid #d0d7de', borderRadius: 10, overflow: 'hidden' },
  wsIndicator: (connected) => ({ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#656d76' }),
  wsDot: (connected) => ({ width: 8, height: 8, borderRadius: '50%', background: connected ? '#1a7f37' : '#cf222e' }),
}

export default function CodeReviewPage() {
  const { repoId, prId } = useParams()
  const { pullRequest, loading, error } = usePullRequest(repoId, prId)
  const { comments, setComments, addComment, resolveComment } = useComments(prId)
  const { reviews, setReviews, addReview } = useReviews(prId)
  const [activeCommentLine, setActiveCommentLine] = useState(null)
  const [prStatus, setPrStatus] = useState(null)

  const onCommentAdded = useCallback((data) => {
    setComments((prev) => {
      if (prev.some((c) => c._id === data.comment._id)) return prev
      return [...prev, data.comment]
    })
  }, [setComments])

  const onReplyAdded = useCallback((data) => {
    setComments((prev) => {
      if (prev.some((c) => c._id === data.reply._id)) return prev
      return [...prev, data.reply]
    })
  }, [setComments])

  const onCommentResolved = useCallback((data) => {
    setComments((prev) =>
      prev.map((c) => c._id === data.commentId || c._id?.toString() === data.commentId?.toString()
        ? { ...c, status: 'resolved' }
        : c
      )
    )
  }, [setComments])

  const onReviewAdded = useCallback((data) => {
    setReviews((prev) => {
      if (prev.some((r) => r._id === data.review._id)) return prev
      return [data.review, ...prev]
    })
  }, [setReviews])

  const onPrStatusChanged = useCallback((data) => {
    setPrStatus(data.status)
  }, [])

  const { connected } = usePullRequestSocket(prId, {
    onCommentAdded,
    onReplyAdded,
    onCommentResolved,
    onReviewAdded,
    onPrStatusChanged,
  })

  if (loading) return <p style={{ color: '#656d76' }}>Loading pull request...</p>
  if (error) return <p style={{ color: '#cf222e' }}>{error}</p>
  if (!pullRequest) return null

  const currentStatus = prStatus || pullRequest.status

  return (
    <div>
      <div style={s.header}>
        <div style={s.titleRow}>
          <h1 style={s.title}>{pullRequest.title}</h1>
          <div style={s.wsIndicator(connected)}>
            <div style={s.wsDot(connected)} />
            {connected ? 'Live' : 'Offline'}
          </div>
        </div>
        <div style={s.meta}>
          <span style={s.badge(currentStatus)}>{currentStatus}</span>
          <span>by {pullRequest.authorId?.name}</span>
          <span>{new Date(pullRequest.createdAt).toLocaleDateString()}</span>
        </div>
        {pullRequest.description && <p style={{ color: '#656d76', marginTop: 10, fontSize: 14 }}>{pullRequest.description}</p>}
      </div>

      <div style={s.layout}>
        <div style={s.panel}>
          <CodeViewer
            code={pullRequest.codeContent}
            comments={comments}
            activeCommentLine={activeCommentLine}
            onLineClick={(line) => setActiveCommentLine(activeCommentLine === line ? null : line)}
            onAddComment={addComment}
          />
        </div>
        <div>
          <div style={s.panel}>
            <CommentPanel
              comments={comments}
              onResolve={resolveComment}
              onReply={addComment}
            />
          </div>
          <div style={{ ...s.panel, marginTop: 16 }}>
            <ReviewSection reviews={reviews} onSubmit={addReview} />
          </div>
        </div>
      </div>
    </div>
  )
}
