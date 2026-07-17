import { useState, useEffect } from 'react'
import api from '../services/api'

export function useAnalytics() {
  const [overview, setOverview] = useState(null)
  const [activity, setActivity] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    setLoading(true)
    Promise.all([
      api.get('/analytics/overview'),
      api.get('/analytics/activity'),
    ])
      .then(([overviewRes, activityRes]) => {
        setOverview(overviewRes.data)
        setActivity(activityRes.data)
      })
      .catch((e) => setError(e.response?.data?.error || 'Failed to fetch analytics'))
      .finally(() => setLoading(false))
  }, [])

  return { overview, activity, loading, error }
}
