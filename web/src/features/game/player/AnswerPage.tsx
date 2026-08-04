import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import clsx from 'clsx'
import { useGameStore } from '../gameSlice'
import { sendAnswer, subscribeToGameTopics, unsubscribeFromGameTopics } from '../gameSocket'
import { useWebSocket } from '@hooks/useWebSocket'
import CountdownTimer from '../shared/CountdownTimer'
import Spinner from '@components/common/Spinner'

const OPTION_COLORS = [
  { bg: 'bg-[#e21b3c] hover:bg-[#c0162f] active:scale-95', shape: '▲' },
  { bg: 'bg-[#1368ce] hover:bg-[#0f56b3] active:scale-95', shape: '◆' },
  { bg: 'bg-[#26890c] hover:bg-[#1f6d09] active:scale-95', shape: '●' },
  { bg: 'bg-[#ffa602] hover:bg-[#e09200] active:scale-95', shape: '■' },
]

export default function AnswerPage() {
  const { sessionId } = useParams<{ sessionId: string }>()
  const navigate = useNavigate()
  const { currentQuestion, selectedOptionIds, submitted, answerResult, gameState, correctOptionIds, toggleOption, markSubmitted } = useGameStore()
  const { whenConnected } = useWebSocket(sessionId ?? null)
  const [textAnswer, setTextAnswer] = useState('')

  useEffect(() => {
    if (!sessionId) return
    whenConnected()
      .then(() => subscribeToGameTopics(sessionId))
      .catch((e) => console.error('WS connect failed', e))
    return () => unsubscribeFromGameTopics(sessionId)
  }, [sessionId]) // eslint-disable-line react-hooks/exhaustive-deps

  // Clear the text input when a new question broadcasts (mirrors gameSlice's
  // reset of selectedOptionIds/submitted in setCurrentQuestion).
  useEffect(() => {
    setTextAnswer('')
  }, [currentQuestion?.questionIndex])

  useEffect(() => {
    if (gameState === 'FINISHED') navigate(`/game/${sessionId}/result`, { replace: true })
  }, [gameState, sessionId, navigate])

  const { leaderboard, nickname } = useGameStore()

  // Between-round leaderboard screen
  if (gameState === 'LEADERBOARD') {
    const myRank = leaderboard.find((e) => e.nickname === nickname)
    return (
      <div className="relative min-h-screen bg-gradient-to-b from-brand-800 via-brand-700 to-brand-600 flex flex-col items-center justify-center p-6 gap-6 overflow-hidden">
        <div className="absolute top-16 right-10 w-40 h-40 rounded-full bg-accent-amber/25 blur-3xl" style={{ animation: 'var(--animate-float)' }} />
        <h2 className="text-3xl font-black font-display text-white" style={{ animation: 'var(--animate-pop)' }}>🏆 Leaderboard</h2>
        {myRank && (
          <div className="bg-[color:var(--color-surface)]/15 backdrop-blur-sm rounded-3xl px-10 py-5 text-center border border-white/20" style={{ animation: 'var(--animate-pop)' }}>
            <p className="text-white/70 text-sm">Your rank</p>
            <p className="text-6xl font-black font-display text-white">#{myRank.rank}</p>
            <p className="text-white/70 text-sm mt-1">{myRank.score.toLocaleString()} pts</p>
          </div>
        )}
        <div className="w-full max-w-sm flex flex-col gap-2">
          {leaderboard.slice(0, 5).map((e, i) => (
            <div key={e.playerId} className={clsx(
              'flex items-center gap-3 rounded-2xl px-4 py-2.5 font-bold animate-in',
              i === 0 ? 'bg-gradient-to-r from-amber-300 to-amber-400 text-slate-100 shadow-lg' :
              i === 1 ? 'bg-gray-200/90 text-slate-100' :
              i === 2 ? 'bg-amber-700/80 text-white' : 'bg-[color:var(--color-surface)]/15 text-white'
            )} style={{ animationDelay: `${i * 60}ms` }}>
              <span className="w-7 text-center">{i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${e.rank}`}</span>
              <span className="flex-1 truncate">{e.nickname}</span>
              <span className="font-display">{e.score.toLocaleString()}</span>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-2 text-white/70 text-sm">
          <Spinner size="sm" />
          <span>Waiting for next question…</span>
        </div>
      </div>
    )
  }

  if (!currentQuestion) return null

  const isMulti = currentQuestion.type === 'MSQ'
  const isTextAnswer = currentQuestion.type === 'TEXT_ANSWER'

  const submit = (ids: string[]) => {
    if (submitted || ids.length === 0) return
    markSubmitted()
    sendAnswer(sessionId!, ids)
  }

  const submitText = (text: string) => {
    if (submitted || text.trim().length === 0) return
    markSubmitted()
    sendAnswer(sessionId!, [], text)
  }

  const handleOptionTap = (optionId: string) => {
    if (submitted) return
    if (isMulti) {
      // MSQ: toggle selection; player confirms with the Submit button
      toggleOption(optionId, false)
    } else {
      // MCQ / TRUE_FALSE: tapping an option submits it immediately
      toggleOption(optionId, true)
      submit([optionId])
    }
  }

  const isSelected = (optionId: string) => selectedOptionIds.includes(optionId)
  const isRevealing = gameState === 'ANSWER_REVEAL'

  const getOptionStyle = (optionId: string, index: number) => {
    if (!isRevealing) {
      return clsx(OPTION_COLORS[index % 4].bg, isSelected(optionId) && 'ring-4 ring-white scale-95')
    }
    if (correctOptionIds.includes(optionId)) return 'bg-green-500 ring-4 ring-white scale-105'
    if (isSelected(optionId)) return 'bg-red-600 opacity-80'
    return 'bg-gray-400 opacity-50'
  }

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col">
      {/* Question header */}
      <div className="bg-gray-800 px-4 py-6 flex items-center justify-between">
        <div className="flex-1 text-center">
          <p className="text-slate-500 text-xs uppercase tracking-widest mb-1">
            Question {currentQuestion.questionIndex + 1} / {currentQuestion.totalQuestions}
          </p>
          <p className="text-white font-bold text-lg leading-snug">{currentQuestion.text}</p>
        </div>
        <CountdownTimer
          seconds={currentQuestion.timeLimitSeconds}
          resetKey={currentQuestion.questionIndex}
          size="sm"
          onExpire={() => {}}
        />
      </div>

      {/* Media */}
      {currentQuestion.mediaUrl && (
        <div className="flex justify-center px-4 py-2">
          <img src={currentQuestion.mediaUrl} alt="" className="max-h-40 rounded-xl object-contain" />
        </div>
      )}

      {/* Answer result banner — correctness only shown when the quiz reveals it */}
      {answerResult && answerResult.revealed && (
        <div className={clsx(
          'mx-4 mt-2 px-4 py-3 rounded-xl text-center font-bold text-white',
          answerResult.correct ? 'bg-green-500' : 'bg-red-500'
        )}>
          {answerResult.correct
            ? `+${answerResult.pointsAwarded.toLocaleString()} pts · Rank #${answerResult.rank}`
            : 'Wrong answer'}
        </div>
      )}
      {/* Correctness hidden — confirm submission without revealing right/wrong */}
      {answerResult && !answerResult.revealed && (
        <div className="mx-4 mt-2 px-4 py-3 rounded-xl text-center font-bold text-white bg-brand-500">
          Answer submitted · locked in
        </div>
      )}

      {/* Text input — TEXT_ANSWER has no options to render a grid for */}
      {isTextAnswer ? (
        <div className="flex-1 flex flex-col p-4 mt-auto gap-3">
          <textarea
            className="w-full flex-1 min-h-[120px] bg-gray-800 text-white rounded-2xl p-4 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-brand-400 disabled:opacity-60"
            placeholder={currentQuestion.placeholderText || 'Type your answer…'}
            maxLength={currentQuestion.characterLimit}
            value={textAnswer}
            onChange={(e) => setTextAnswer(e.target.value)}
            disabled={submitted || isRevealing}
          />
          {currentQuestion.characterLimit && (
            <p className="text-right text-xs text-slate-500">
              {textAnswer.length} / {currentQuestion.characterLimit}
            </p>
          )}
          {!submitted && !isRevealing && (
            <button
              onClick={() => submitText(textAnswer)}
              disabled={textAnswer.trim().length === 0}
              className="w-full rounded-2xl py-4 font-black text-white bg-brand-600 hover:bg-brand-700 disabled:bg-gray-600 disabled:opacity-60 transition-colors"
            >
              Submit answer
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Answer grid */}
          <div className="flex-1 grid grid-cols-2 gap-3 p-4 mt-auto">
            {currentQuestion.options.map((option, i) => (
              <button
                key={option.id}
                onClick={() => handleOptionTap(option.id)}
                disabled={submitted}
                className={clsx(
                  'rounded-2xl p-4 flex flex-col items-center justify-center gap-2 transition-all font-bold text-white text-sm min-h-[100px]',
                  getOptionStyle(option.id, i)
                )}
              >
                <span className="text-2xl">{OPTION_COLORS[i % 4].shape}</span>
                <span className="text-center leading-tight">{option.text}</span>
              </button>
            ))}
          </div>

          {/* MSQ needs an explicit submit — players may pick more than one */}
          {isMulti && !submitted && !isRevealing && (
            <div className="p-4 pt-0">
              <button
                onClick={() => submit(selectedOptionIds)}
                disabled={selectedOptionIds.length === 0}
                className="w-full rounded-2xl py-4 font-black text-white bg-brand-600 hover:bg-brand-700 disabled:bg-gray-600 disabled:opacity-60 transition-colors"
              >
                Submit{selectedOptionIds.length > 0 ? ` (${selectedOptionIds.length} selected)` : ''}
              </button>
              <p className="text-center text-slate-400 text-xs mt-2">Select all that apply</p>
            </div>
          )}

          {!isMulti && !submitted && !isRevealing && (
            <p className="text-center text-slate-400 text-sm pb-4">Tap an answer</p>
          )}
        </>
      )}
    </div>
  )
}
