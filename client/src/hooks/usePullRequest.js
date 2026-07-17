import { useState, useEffect, useCallback } from 'react'
import api from '../services/api'

export function usePullRequest(repoId, prId) {
  const [pullRequest, setPullRequest] = useState(null)
  const [pullRequests, setPullRequests] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const fetchPullRequests = useCallback(async () => {
    if (!repoId) return
    setLoading(true)
    try {
      const res = await api.get(`/repositories/${repoId}/pullrequests`)
      setPullRequests(res.data)
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to fetch pull requests')
    } finally { setLoading(false) }
  }, [repoId])

  const fetchPullRequest = useCallback(async () => {
    if (!repoId || !prId) return
    setLoading(true)
    try {
      const res = await api.get(`/repositories/${repoId}/pullrequests/${prId}`)
      setPullRequest(res.data)
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to fetch pull request')
    } finally { setLoading(false) }
  }, [repoId, prId])

  const createPullRequest = useCallback(async (data) => {
    const res = await api.post(`/repositories/${repoId}/pullrequests`, data)
    setPullRequests((prev) => [res.data, ...prev])
    return res.data
  }, [repoId])

  const updateStatus = useCallback(async (status) => {
    const res = await api.patch(`/repositories/${repoId}/pullrequests/${prId}/status`, { status })
    setPullRequest(res.data)
    return res.data
  }, [repoId, prId])

  useEffect(() => {
    if (prId) fetchPullRequest()
    else fetchPullRequests()
  }, [prId, fetchPullRequest, fetchPullRequests])

  return { pullRequest, pullRequests, loading, error, createPullRequest, updateStatus, refetch: prId ? fetchPullRequest : fetchPullRequests }
}
