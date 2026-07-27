import { useEffect, useState } from 'react'
import { useNavigate, useParams, useBlocker } from 'react-router-dom'
import { apiClient } from '@services/api/axiosClient'
import { ENDPOINTS } from '@services/api/endpoints'
import { useGameStore } from '../gameSlice'
import { subscribeToGameTopics, unsubscribeFromGameTopics, fetchLobbyRoster } from '../gameSocket'
import { useWebSocket } from '@hooks/useWebSocket'
import QrCodeDisplay from '@components/common/QrCodeDisplay'
import Button from '@components/common/Button'

interface SessionInfo {
  sessionId: string
  pin: string
  qrCode: string
  joinUrl: string
  state: string
  playerCount: number
}

export default function HostLobbyPage() {
  const { sessionId } = useParams<{ sessionId: string }>()
  const navigate = useNavigate()
  const { lobbyPlayers, gameState } = useGameStore()
  const { whenConnected } = useWebSocket(sessionId ?? null)
  const [session, setSessionInfo] = useState<SessionInfo | null>(null)
  const [starting, setStarting] = useState(false)

  useBlocker(({ nextLocation }) =>
    !nextLocation.pathname.startsWith('/host/') &&
    !window.confirm('A game is in progress. Are you sure you want to leave?')
  )

  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = '' }
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [])

  useEffect(() => {
    if (!sessionId) return

    const stored = sessionStorage.getItem(`session-${sessionId}`)
    if (stored) setSessionInfo(JSON.parse(stored))

    whenConnected()
      .then(() => {
        subscribeToGameTopics(sessionId)
        // Reconcile any players who joined before we subscribed / on reconnect.
        return fetchLobbyRoster(sessionId)
      })
      .catch((e) => console.error('WS connect failed', e))
    return () => unsubscribeFromGameTopics(sessionId)
  }, [sessionId]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (gameState === 'QUESTION') {
      navigate(`/host/${sessionId}/question`, { replace: true })
    }
  }, [gameState, sessionId, navigate])

  const handleStart = async () => {
    if (starting) return
    setStarting(true)
    try {
      await apiClient.post(ENDPOINTS.game.start, { sessionId })
    } catch (e: any) {
      // 409 = game already started by a previous click — navigate anyway
      if (e?.status !== 409) {
        console.error('Start failed', e)
        setStarting(false)
        return
      }
    }
    navigate(`/host/${sessionId}/question`, { replace: true })
  }

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col lg:flex-row">
      {/* Left — QR + PIN */}
      <div className="flex-1 flex flex-col items-center justify-center p-8 gap-6">
        <h1 className="text-3xl font-black text-white">Waiting for players...</h1>
        {session ? (
          <QrCodeDisplay src={session.qrCode} pin={session.pin} joinUrl={session.joinUrl} size={240} />
        ) : (
          <div className="text-white/50 text-sm">Loading QR code...</div>
        )}
        <Button size="lg" onClick={handleStart} loading={starting} disabled={lobbyPlayers.length === 0}>
          {lobbyPlayers.length === 0
            ? 'Waiting for players…'
            : `Start Game (${lobbyPlayers.length} joined)`}
        </Button>
      </div>

      {/* Right — player list */}
      <div className="w-full lg:w-80 bg-gray-800 p-6 overflow-y-auto">
        <h2 className="text-white font-bold mb-4 text-sm uppercase tracking-widest">
          Players — {lobbyPlayers.length}
        </h2>
        <div className="flex flex-wrap gap-2">
          {lobbyPlayers.map((p) => (
            <span
              key={p.playerId}
              className="bg-brand-600 text-white text-sm font-semibold px-3 py-1.5 rounded-full animate-fade-in"
            >
              {p.nickname}
            </span>
          ))}
        </div>
        {lobbyPlayers.length === 0 && (
          <p className="text-slate-400 text-sm">Waiting for players to join...</p>
        )}
      </div>
    </div>
  )
}
