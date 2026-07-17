import { useEffect } from 'react'
import { useAuthContext } from '../context/AuthContext'
import { setTokenAccessors } from '../services/api'

export function useAuth() {
  const ctx = useAuthContext()

  useEffect(() => {
    setTokenAccessors(() => ctx.accessToken, ctx.refreshToken)
  }, [ctx.accessToken, ctx.refreshToken])

  return ctx
}
