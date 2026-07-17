import { useEffect, useRef, useState } from 'react'
import { io } from 'socket.io-client'
import { useAuthContext } from '../context/AuthContext'

export function useSocket() {
  const { accessToken } = useAuthContext()
  const socketRef = useRef(null)
  const [connected, setConnected] = useState(false)

  useEffect(() => {
    if (!accessToken) return

    const socket = io('http://localhost:5000', {
      auth: { token: accessToken },
      reconnection: true,
    })

    socket.on('connect', () => setConnected(true))
    socket.on('disconnect', () => setConnected(false))
    socket.on('connect_error', (err) => console.error('Socket connection error:', err.message))

    socketRef.current = socket

    return () => {
      socket.disconnect()
      socketRef.current = null
    }
  }, [accessToken])

  return { socket: socketRef.current, connected }
}
