import { useNavigate } from 'react-router-dom'
import type { Quiz } from '@apptypes/quiz.types'
import Button from '@components/common/Button'
import Icon from '@components/common/Icon'
import { formatDate } from '@utils/formatters'
import { quizApi } from '../quizApi'
import ShareQuizModal from './ShareQuizModal'
import { useRef, useState } from 'react'

interface QuizCardProps {
  quiz: Quiz
  onDelete?: () => void
}

export default function QuizCard({ quiz, onDelete }: QuizCardProps) {
  const navigate = useNavigate()
  const [launching, setLaunching] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)
  const shareBtnRef = useRef<HTMLButtonElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)

  const handleLaunch = async () => {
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
    <div ref={cardRef} className="card-interactive overflow-hidden group flex flex-col h-full">
      {/* Cover — image or a playful gradient with the quiz initial */}
      {quiz.coverImageUrl ? (
        <img src={quiz.coverImageUrl} alt="" className="w-full h-28 object-cover" />
      ) : (
        <div className="relative h-28 gradient-brand overflow-hidden">
          <div className="absolute -right-6 -top-6 w-24 h-24 rounded-full bg-[color:var(--color-surface)]/15 blur-xl" />
          <span className="absolute bottom-3 left-4 text-4xl font-black font-display text-white/90">
            {quiz.title?.charAt(0).toUpperCase() || '?'}
          </span>
        </div>
      )}
      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-2 mb-1.5">
          <h3 className="font-bold font-display text-slate-100 leading-snug">{quiz.title}</h3>
          {quiz.isPublic && (
            <span className="text-[10px] font-bold uppercase tracking-wide bg-success/15 text-green-700 px-2 py-0.5 rounded-full shrink-0">Public</span>
          )}
        </div>
        {quiz.description && (
          <p className="text-sm text-slate-400 mb-3 line-clamp-2">{quiz.description}</p>
        )}
        <div className="flex items-center gap-2 text-xs text-slate-500 mb-4">
          <span className="inline-flex items-center gap-1 bg-brand-500/10 text-brand-400 font-medium px-2 py-0.5 rounded-full">
            {quiz.questionCount} Qs
          </span>
          {quiz.createdAt && <span>{formatDate(quiz.createdAt)}</span>}
        </div>
        <div className="flex gap-2 mt-auto">
          <Button size="sm" onClick={handleLaunch} loading={launching} className="flex-1">
            <Icon name="play" className="w-4 h-4" /> Launch
          </Button>
          <button onClick={() => navigate(`/quizzes/${quiz.id}/edit`)}
            title="Edit" className="grid place-items-center w-9 h-9 rounded-xl text-slate-400 hover:bg-brand-500/10 hover:text-brand-300 transition-colors">
            <Icon name="quizzes" className="w-4 h-4" />
          </button>
          <button onClick={() => setShareOpen((v) => !v)} ref={shareBtnRef}
            title="Share" className="grid place-items-center w-9 h-9 rounded-xl text-slate-400 hover:bg-brand-500/10 hover:text-brand-300 transition-colors">
            <Icon name="share" className="w-4 h-4" />
          </button>
          {onDelete && (
            <button onClick={onDelete}
              title="Delete" className="grid place-items-center w-9 h-9 rounded-xl text-slate-500 hover:bg-danger/10 hover:text-danger transition-colors">
              &times;
            </button>
          )}
        </div>
      </div>

      {quiz.id && (
        <ShareQuizModal
          quizId={quiz.id}
          quizTitle={quiz.title}
          open={shareOpen}
          onClose={() => setShareOpen(false)}
          anchorRef={cardRef}
          triggerRef={shareBtnRef}
        />
      )}
    </div>
  )
}
