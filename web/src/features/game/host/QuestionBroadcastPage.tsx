import { useEffect, useRef, useCallback } from 'react'
import { useParams, useNavigate, useBlocker } from 'react-router-dom'
import clsx from 'clsx'
import { apiClient } from '@services/api/axiosClient'
import { ENDPOINTS } from '@services/api/endpoints'
import { useGameStore } from '../gameSlice'
import { subscribeToGameTopics, unsubscribeFromGameTopics, syncCurrentQuestion } from '../gameSocket'
import { useWebSocket } from '@hooks/useWebSocket'
import CountdownTimer from '../shared/CountdownTimer'
import Button from '@components/common/Button'

const OPTION_COLORS = ['bg-[#e21b3c]', 'bg-[#1368ce]', 'bg-[#26890c]', 'bg-[#ffa602]']
const SHAPES = ['▲', '◆', '●', '■']

export default function QuestionBroadcastPage() {
  const { sessionId } = useParams<{ sessionId: string }>()
  const navigate = useNavigate()
  const { currentQuestion, gameState, correctOptionIds } = useGameStore()
  const advancing = useRef(false)
  const { whenConnected } = useWebSocket(sessionId ?? null)

  useEffect(() => {
    if (!sessionId) return
    whenConnected()
      .then(() => {
        subscribeToGameTopics(sessionId)
        // Self-heal: if the /question push arrived during the lobby→question
        // route change, pull the current question so we don't render blank.
        return syncCurrentQuestion(sessionId)
      })
      .catch((e) => console.error('WS connect failed', e))
    return () => unsubscribeFromGameTopics(sessionId)
  }, [sessionId]) // eslint-disable-line react-hooks/exhaustive-deps

  // Block in-app navigation (React Router)
  useBlocker(({ nextLocation }) =>
    !nextLocation.pathname.startsWith('/host/') &&
    !window.confirm('A game is in progress. Are you sure you want to leave?')
  )

  // Block browser back / refresh / close
  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = '' }
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [])

  useEffect(() => {
    if (gameState === 'LEADERBOARD') navigate(`/host/${sessionId}/leaderboard`, { replace: true })
    if (gameState === 'FINISHED') navigate(`/host/${sessionId}/leaderboard`, { replace: true })
  }, [gameState, sessionId, navigate])

  const handleNext = useCallback(async () => {
    if (advancing.current) return
    advancing.current = true
    try {
      await apiClient.post(`${ENDPOINTS.game.next}?sessionId=${sessionId}`)
    } finally {
      advancing.current = false
    }
  }, [sessionId])

  if (!currentQuestion) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <p className="text-white/60 text-sm">Loading question…</p>
      </div>
    )
  }

  const isRevealing = gameState === 'ANSWER_REVEAL'

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col">
      {/* Top bar */}
      <div className="flex items-center justify-between px-6 py-4 bg-gray-800">
        <div>
          <p className="text-slate-500 text-xs uppercase tracking-widest">
            Question {currentQuestion.questionIndex + 1} / {currentQuestion.totalQuestions}
          </p>
          <p className="text-gray-200 font-semibold text-sm mt-0.5">{currentQuestion.type}</p>
        </div>
        <CountdownTimer seconds={currentQuestion.timeLimitSeconds} resetKey={currentQuestion.questionIndex} onExpire={handleNext} />
      </div>

      {/* Question text */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-4 gap-6">
        {currentQuestion.mediaUrl && (
          <img src={currentQuestion.mediaUrl} alt="" className="max-h-48 rounded-xl object-contain" />
        )}
        <h2 className="text-2xl md:text-3xl font-black text-white text-center max-w-3xl">
          {currentQuestion.text}
        </h2>

        {/* TEXT_ANSWER has no options — players are typing a free-text response */}
        {currentQuestion.type === 'TEXT_ANSWER' ? (
          <p className="text-slate-400 text-sm">Players are typing their answers…</p>
        ) : (
          <div className="grid grid-cols-2 gap-3 w-full max-w-3xl">
            {currentQuestion.options.map((option, i) => {
              const isCorrect = correctOptionIds.includes(option.id)
              return (
                <div
                  key={option.id}
                  className={clsx(
                    'rounded-2xl px-4 py-3 flex items-center gap-3 transition-all',
                    OPTION_COLORS[i % 4],
                    isRevealing && !isCorrect && 'opacity-40',
                    isRevealing && isCorrect && 'ring-4 ring-white scale-105'
                  )}
                >
                  <span className="text-white text-xl shrink-0">{SHAPES[i % 4]}</span>
                  <span className="text-white font-bold text-sm leading-snug">{option.text}</span>
                  {isRevealing && isCorrect && <span className="ml-auto text-white text-xl">✓</span>}
                </div>
              )
            })}
          </div>
        )}

        {isRevealing && (
          <Button size="lg" onClick={handleNext}>
            {currentQuestion.questionIndex + 1 < currentQuestion.totalQuestions
              ? 'Next Question →'
              : 'Show Final Results'}
          </Button>
        )}
      </div>
    </div>
  )
}
