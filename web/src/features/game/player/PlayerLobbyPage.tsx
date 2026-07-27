import { useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useGameStore } from '../gameSlice'
import { subscribeToGameTopics, unsubscribeFromGameTopics, syncCurrentQuestion } from '../gameSocket'
import { useWebSocket } from '@hooks/useWebSocket'
import Spinner from '@components/common/Spinner'

export default function PlayerLobbyPage() {
  const { sessionId } = useParams<{ sessionId: string }>()
  const navigate = useNavigate()
  const { nickname, gameState } = useGameStore()
  const { whenConnected } = useWebSocket(sessionId ?? null)

  useEffect(() => {
    if (!sessionId) return
    whenConnected()
      .then(() => subscribeToGameTopics(sessionId))
      .catch((e) => console.error('WS connect failed', e))
    return () => unsubscribeFromGameTopics(sessionId)
  }, [sessionId]) // eslint-disable-line react-hooks/exhaustive-deps

  // Self-heal: while waiting in the lobby, periodically confirm with the server
  // whether the game has advanced to a question. If the host's start broadcast
  // was missed (e.g. we subscribed a moment too late), this recovers us instead
  // of leaving the player stuck on "Waiting for host…".
  useEffect(() => {
    if (!sessionId || gameState === 'QUESTION') return
    const poll = setInterval(() => {
      syncCurrentQuestion(sessionId).catch(() => { /* transient; keep waiting */ })
    }, 2500)
    return () => clearInterval(poll)
  }, [sessionId, gameState])

  // Navigate when host starts the game
  useEffect(() => {
    if (gameState === 'QUESTION') {
      navigate(`/game/${sessionId}/answer`, { replace: true })
    }
  }, [gameState, sessionId, navigate])

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-600 to-brand-500 flex flex-col items-center justify-center gap-8 p-6">
      <div className="text-center">
        <p className="text-white/80 text-sm uppercase tracking-widest mb-2">You're in!</p>
        <h1 className="text-4xl font-black text-white">{nickname}</h1>
      </div>

      <div className="bg-[color:var(--color-surface)]/20 rounded-2xl p-8 flex flex-col items-center gap-4">
        <Spinner size="lg" />
        <p className="text-white font-semibold">Waiting for host to start...</p>
      </div>

      <p className="text-white/60 text-xs">Keep this screen open</p>
    </div>
  )
}
