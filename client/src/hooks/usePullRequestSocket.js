import { useEffect, useState } from 'react'
import { useSocket } from './useSocket'

export function usePullRequestSocket(prId, callbacks) {
  const { socket, connected: socketConnected } = useSocket()
  const [connected, setConnected] = useState(false)

  useEffect(() => {
    setConnected(socketConnected)
  }, [socketConnected])

  useEffect(() => {
    if (!socket || !prId) return

    socket.emit('joinPullRequest', { prId })

    const { onCommentAdded, onReplyAdded, onCommentResolved, onReviewAdded, onPrStatusChanged } = callbacks

    if (onCommentAdded) socket.on('commentAdded', onCommentAdded)
    if (onReplyAdded) socket.on('replyAdded', onReplyAdded)
    if (onCommentResolved) socket.on('commentResolved', onCommentResolved)
    if (onReviewAdded) socket.on('reviewAdded', onReviewAdded)
    if (onPrStatusChanged) socket.on('prStatusChanged', onPrStatusChanged)

    return () => {
      socket.emit('leavePullRequest', { prId })
      socket.off('commentAdded', onCommentAdded)
      socket.off('replyAdded', onReplyAdded)
      socket.off('commentResolved', onCommentResolved)
      socket.off('reviewAdded', onReviewAdded)
      socket.off('prStatusChanged', onPrStatusChanged)
    }
  }, [socket, prId])

  return { connected }
}
