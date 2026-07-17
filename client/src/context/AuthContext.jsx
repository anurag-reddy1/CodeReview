import React, { createContext, useContext, useState, useCallback, useEffect } from 'react'
import api from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [accessToken, setAccessToken] = useState(null)
  const [loading, setLoading] = useState(true)

  const login = useCallback(async (email, password) => {
    const res = await api.post('/auth/login', { email, password })
    setAccessToken(res.data.accessToken)
    setUser(res.data.user)
    return res.data
  }, [])

  const logout = useCallback(async () => {
    try { await api.post('/auth/logout') } catch {}
    setAccessToken(null)
    setUser(null)
  }, [])

  const refreshToken = useCallback(async () => {
    try {
      const res = await api.post('/auth/refresh')
      setAccessToken(res.data.accessToken)
      return res.data.accessToken
    } catch {
      setAccessToken(null)
      setUser(null)
      return null
    }
  }, [])

  useEffect(() => {
    refreshToken().finally(() => setLoading(false))
  }, [refreshToken])

  return (
    <AuthContext.Provider value={{ user, accessToken, login, logout, refreshToken, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuthContext = () => useContext(AuthContext)
