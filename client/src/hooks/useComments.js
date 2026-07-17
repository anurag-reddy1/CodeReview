import { useState, useEffect, useCallback } from 'react'
import api from '../services/api'

export function useComments(prId) {
  const [comments, setComments] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const fetchComments = useCallback(async () => {
    if (!prId) return
    setLoading(true)
    try {
      const res = await api.get(`/pullrequests/${prId}/comments`)
      setComments(res.data)
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to fetch comments')
    } finally { setLoading(false) }
  }, [prId])

  const addComment = useCallback(async (lineNumber, content, parentCommentId = null) => {
    let res
    if (parentCommentId) {
      res = await api.post(`/comments/${parentCommentId}/reply`, { lineNumber, content })
    } else {
      res = await api.post(`/pullrequests/${prId}/comments`, { lineNumber, content })
    }
    setComments((prev) => prev.some((c) => c._id === res.data._id) ? prev : [...prev, res.data])
    return res.data
  }, [prId])

  const resolveComment = useCallback(async (commentId) => {
    const res = await api.patch(`/comments/${commentId}/resolve`)
    setComments((prev) => prev.map((c) => c._id === commentId ? res.data : c))
    return res.data
  }, [])

  useEffect(() => { fetchComments() }, [fetchComments])

  return { comments, setComments, loading, error, addComment, resolveComment, refetch: fetchComments }
}
