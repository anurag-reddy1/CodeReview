import React from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

export default function ProtectedRoute({ children }) {
  const { user, accessToken, loading } = useAuth()
  if (loading) return <div style={{ color: '#1f2328', padding: 40, textAlign: 'center' }}>Loading...</div>
  if (!accessToken) return <Navigate to="/login" replace />
  return children ? children : <Outlet />
}
