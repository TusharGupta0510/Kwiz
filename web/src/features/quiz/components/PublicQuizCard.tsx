import { useNavigate } from 'react-router-dom'
import { useState } from 'react'
import type { Quiz } from '@apptypes/quiz.types'
import Button from '@components/common/Button'
import Icon from '@components/common/Icon'
import { useAuthStore } from '@app/store'
import { quizApi } from '../quizApi'

interface PublicQuizCardProps {
  quiz: Quiz
}

export default function PublicQuizCard({ quiz }: PublicQuizCardProps) {
  const navigate = useNavigate()
  const userId = useAuthStore((s) => s.userId)
  const [launching, setLaunching] = useState(false)

  const isOwn = !!userId && quiz.ownerId === userId

  const handleHost = async () => {
    setLaunching(true)
    try {
      const res = await quizApi.startGame(quiz.id!)
      const { sessionId } = res.data.data
      sessionStorage.setItem(`session-${sessionId}`, JSON.stringify(res.data.data))
      navigate(`/host/${sessionId}`)
    } finally {
      setLaunching(false)
    }
  }

  return (
    <div className="card-interactive overflow-hidden flex flex-col h-full">
      {quiz.coverImageUrl ? (
        <img src={quiz.coverImageUrl} alt="" className="w-full h-28 object-cover" />
      ) : (
        <div className="relative h-28 bg-gradient-to-br from-accent-cyan to-brand-600 overflow-hidden">
          <div className="absolute -right-6 -top-6 w-24 h-24 rounded-full bg-[color:var(--color-surface)]/15 blur-xl" />
          <span className="absolute bottom-3 left-4 text-4xl font-black font-display text-white/90">
            {quiz.title?.charAt(0).toUpperCase() || '?'}
          </span>
        </div>
      )}
      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-2 mb-1.5">
          <h3 className="font-bold font-display text-slate-100 leading-snug">{quiz.title}</h3>
          {isOwn && (
            <span className="text-[10px] font-bold uppercase tracking-wide bg-brand-500/20 text-brand-300 px-2 py-0.5 rounded-full shrink-0">Yours</span>
          )}
        </div>
        {quiz.description && (
          <p className="text-sm text-slate-400 mb-3 line-clamp-2">{quiz.description}</p>
        )}
        <div className="flex items-center gap-2 text-xs text-slate-500 mb-4">
          <span className="inline-flex items-center gap-1 bg-brand-500/10 text-brand-400 font-medium px-2 py-0.5 rounded-full">
            {quiz.questionCount} Qs
          </span>
          {quiz.ownerDisplayName && <span>by {quiz.ownerDisplayName}</span>}
        </div>
        <div className="mt-auto">
          <Button size="sm" onClick={handleHost} loading={launching} className="w-full">
            <Icon name="play" className="w-4 h-4" /> Host this quiz
          </Button>
        </div>
      </div>
    </div>
  )
}
