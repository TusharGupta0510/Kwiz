import { useEffect, useRef, useCallback, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useGameStore } from '../gameSlice'
import { subscribeToGameTopics, unsubscribeFromGameTopics } from '../gameSocket'
import { useWebSocket } from '@hooks/useWebSocket'
import PodiumScreen from '../shared/PodiumScreen'
import Button from '@components/common/Button'
import { apiClient } from '@services/api/axiosClient'
import { ENDPOINTS } from '@services/api/endpoints'
import clsx from 'clsx'

export default function LeaderboardPage() {
  const { sessionId } = useParams<{ sessionId: string }>()
  const navigate = useNavigate()
  const { leaderboard, gameState, reset } = useGameStore()
  const { whenConnected } = useWebSocket(sessionId ?? null)
  const advancing = useRef(false)
  const [isAdvancing, setIsAdvancing] = useState(false)

  useEffect(() => {
    if (!sessionId) return
    whenConnected()
      .then(() => subscribeToGameTopics(sessionId))
      .catch((e) => console.error('WS connect failed', e))
    return () => unsubscribeFromGameTopics(sessionId)
  }, [sessionId]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (gameState === 'QUESTION') navigate(`/host/${sessionId}/question`, { replace: true })
    if (gameState === 'FINISHED') navigate(`/host/${sessionId}/leaderboard`, { replace: true })
  }, [gameState, sessionId, navigate])

  const isFinished = leaderboard.length > 0 && gameState === 'FINISHED'

  const handleNext = useCallback(async () => {
    if (advancing.current) return
    advancing.current = true
    setIsAdvancing(true)
    try {
      await apiClient.post(`${ENDPOINTS.game.next}?sessionId=${sessionId}`)
    } finally {
      advancing.current = false
      setIsAdvancing(false)
    }
  }, [sessionId])

  const handleFinish = () => {
    reset()
    navigate('/quizzes', { replace: true })
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-brand-800 to-brand-600 flex flex-col">
      <div className="flex-1 overflow-y-auto">
        {isFinished ? (
          <PodiumScreen entries={leaderboard} />
        ) : (
          <div className="p-6">
            <h2 className="text-2xl font-black text-white text-center mb-6">Leaderboard</h2>
            <div className="max-w-md mx-auto flex flex-col gap-2">
              {leaderboard.map((entry, i) => (
                <div
                  key={entry.playerId}
                  className={clsx(
                    'flex items-center gap-4 rounded-2xl px-4 py-3',
                    i === 0 ? 'bg-yellow-400 text-slate-100' :
                    i === 1 ? 'bg-gray-300 text-slate-100' :
                    i === 2 ? 'bg-amber-600 text-white' : 'bg-[color:var(--color-surface)]/20 text-white'
                  )}
                >
                  <span className="text-2xl font-black w-8">#{entry.rank}</span>
                  <span className="flex-1 font-bold">{entry.nickname}</span>
                  <span className="font-black">{entry.score.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="p-6 flex justify-center">
        {isFinished ? (
          <Button size="lg" variant="secondary" onClick={handleFinish}>
            Back to quizzes
          </Button>
        ) : (
          <Button size="lg" onClick={handleNext} loading={isAdvancing}>
            Next Question →
          </Button>
        )}
      </div>
    </div>
  )
}
