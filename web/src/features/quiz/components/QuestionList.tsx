import clsx from 'clsx'
import { useQuizEditorStore } from '../quizSlice'
import Button from '@components/common/Button'

export default function QuestionList() {
  const { quiz, activeQuestionIndex, setActiveQuestion, addQuestion, removeQuestion, reorderQuestion } = useQuizEditorStore()

  if (!quiz) return null

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700">
        <span className="text-sm font-semibold text-slate-200">Questions ({quiz.questions.length})</span>
        <Button size="sm" onClick={addQuestion}>+ Add</Button>
      </div>
      <div className="flex-1 overflow-y-auto">
        {quiz.questions.map((q, i) => (
          <div
            key={i}
            onClick={() => setActiveQuestion(i)}
            className={clsx(
              'flex items-start gap-3 px-4 py-3 cursor-pointer border-b border-slate-800 hover:bg-[color:var(--color-surface-2)] transition-colors',
              activeQuestionIndex === i && 'bg-brand-500/10 border-l-4 border-l-brand-500'
            )}
          >
            <span className="text-xs font-bold text-slate-500 mt-0.5 w-4 shrink-0">{i + 1}</span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-100 truncate">
                {q.text || <span className="text-slate-500 italic">Untitled question</span>}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">{q.type} · {q.timeLimitSeconds}s</p>
            </div>
            <div className="flex items-center gap-0.5 shrink-0">
              <button
                onClick={(e) => { e.stopPropagation(); reorderQuestion(i, i - 1) }}
                disabled={i === 0}
                title="Move up"
                className="text-slate-600 hover:text-brand-500 disabled:opacity-30 disabled:hover:text-slate-600 transition-colors px-0.5"
              >
                ↑
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); reorderQuestion(i, i + 1) }}
                disabled={i === quiz.questions.length - 1}
                title="Move down"
                className="text-slate-600 hover:text-brand-500 disabled:opacity-30 disabled:hover:text-slate-600 transition-colors px-0.5"
              >
                ↓
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); removeQuestion(i) }}
                title="Delete question"
                className="text-slate-600 hover:text-red-400 transition-colors px-0.5"
              >
                ✕
              </button>
            </div>
          </div>
        ))}
        {quiz.questions.length === 0 && (
          <div className="p-6 text-center text-sm text-slate-500">
            No questions yet — click "+ Add" to start
          </div>
        )}
      </div>
    </div>
  )
}
