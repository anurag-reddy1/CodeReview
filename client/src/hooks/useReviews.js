import { useState, useEffect, useCallback } from 'react'
import api from '../services/api'

export function useReviews(prId) {
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const fetchReviews = useCallback(async () => {
    if (!prId) return
    setLoading(true)
    try {
      const res = await api.get(`/pullrequests/${prId}/reviews`)
      setReviews(res.data)
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to fetch reviews')
    } finally { setLoading(false) }
  }, [prId])

  const addReview = useCallback(async (verdict, summary) => {
    const res = await api.post(`/pullrequests/${prId}/reviews`, { verdict, summary })
    setReviews((prev) => prev.some((r) => r._id === res.data._id) ? prev : [res.data, ...prev])
    return res.data
  }, [prId])

  useEffect(() => { fetchReviews() }, [fetchReviews])

  return { reviews, setReviews, loading, error, addReview, refetch: fetchReviews }
}
