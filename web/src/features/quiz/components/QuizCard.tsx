import { useNavigate } from 'react-router-dom'
import type { Quiz } from '@apptypes/quiz.types'
import Button from '@components/common/Button'
import Icon from '@components/common/Icon'
import Modal from '@components/common/Modal'
import Spinner from '@components/common/Spinner'
import { formatDate } from '@utils/formatters'
import { quizApi } from '../quizApi'
import { orgApi, type QuizShareDto } from '@features/organization/orgApi'
import ShareQuizModal from './ShareQuizModal'
import { useRef, useState } from 'react'

interface QuizCardProps {
  quiz: Quiz
  onDelete?: () => void
  deleting?: boolean
}

export default function QuizCard({ quiz, onDelete, deleting }: QuizCardProps) {
  const navigate = useNavigate()
  const [launching, setLaunching] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)
  const [checkingShares, setCheckingShares] = useState(false)
  const [blockingShares, setBlockingShares] = useState<QuizShareDto[] | null>(null)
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

  // Shared-with-an-org quizzes can't be deleted until access is revoked (the
  // backend enforces this too — this check just gives a clear message up
  // front instead of a generic error after the fact).
  const handleDeleteClick = async () => {
    if (!quiz.id) return
    setCheckingShares(true)
    try {
      const shares = await orgApi.getShares(quiz.id).then((r) => r.data.data)
      if (shares.length > 0) {
        setBlockingShares(shares)
      } else {
        setConfirmDeleteOpen(true)
      }
    } catch {
      // If the share check itself fails, fall back to the normal confirm —
      // the backend still enforces the rule and will surface its own error.
      setConfirmDeleteOpen(true)
    } finally {
      setCheckingShares(false)
    }
  }

  const orgNames = blockingShares
    ? [...new Set(blockingShares.map((s) => s.orgName))]
    : []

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
            <button onClick={handleDeleteClick} disabled={checkingShares}
              title="Delete" className="grid place-items-center w-9 h-9 rounded-xl text-slate-500 hover:bg-danger/10 hover:text-danger transition-colors disabled:opacity-50">
              {checkingShares ? <Spinner size="sm" /> : <>&times;</>}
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

      {/* Blocking: quiz is shared with one or more organizations */}
      <Modal open={!!blockingShares} onClose={() => setBlockingShares(null)} title="Can't delete this quiz" size="sm">
        <p className="text-sm text-slate-300 mb-2">
          “{quiz.title}” is shared with {orgNames.length === 1 ? 'an organization' : `${orgNames.length} organizations`}:
        </p>
        <ul className="text-sm text-slate-300 list-disc list-inside mb-4">
          {orgNames.map((name) => <li key={name}>{name}</li>)}
        </ul>
        <p className="text-sm text-slate-400 mb-5">
          Revoke organization access from the Share panel before deleting this quiz.
        </p>
        <div className="flex justify-end">
          <Button variant="ghost" onClick={() => setBlockingShares(null)}>Got it</Button>
        </div>
      </Modal>

      <Modal open={confirmDeleteOpen} onClose={() => setConfirmDeleteOpen(false)} title="Delete quiz" size="sm">
        {quiz.isPublic && (
          <p className="text-sm text-amber-400 bg-amber-400/10 rounded-lg px-3 py-2 mb-3">
            This is a public quiz — anyone can currently find and play it.
          </p>
        )}
        <p className="text-sm text-slate-300 mb-5">
          Delete “{quiz.title}”? This can't be undone.
        </p>
        <div className="flex gap-2 justify-end">
          <Button variant="ghost" onClick={() => setConfirmDeleteOpen(false)}>Cancel</Button>
          <Button
            variant="danger"
            loading={deleting}
            onClick={() => { setConfirmDeleteOpen(false); onDelete?.() }}
          >
            Delete
          </Button>
        </div>
      </Modal>
    </div>
  )
}
