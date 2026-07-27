import type { Question, AnswerOption } from '@apptypes/quiz.types'
import MediaUploader from './MediaUploader'
import clsx from 'clsx'

interface QuestionFormMSQProps {
  question: Question
  onChange: (question: Question) => void
}

const OPTION_COLORS = ['border-[#e21b3c]', 'border-[#1368ce]', 'border-[#26890c]', 'border-[#ffa602]']

export default function QuestionFormMSQ({ question, onChange }: QuestionFormMSQProps) {
  const update = (patch: Partial<Question>) => onChange({ ...question, ...patch })

  const updateOption = (index: number, patch: Partial<AnswerOption>) => {
    const options = question.options.map((o, i) => i === index ? { ...o, ...patch } : o)
    update({ options })
  }

  // Unlike MCQ, MSQ toggles each option independently — any number can be correct.
  const toggleCorrect = (index: number) => {
    const options = question.options.map((o, i) => i === index ? { ...o, correct: !o.correct } : o)
    update({ options })
  }

  const correctCount = question.options.filter((o) => o.correct).length

  return (
    <div className="flex flex-col gap-4">
      <div>
        <label className="block text-sm font-medium text-slate-200 mb-1">Question</label>
        <textarea
          className="w-full border border-slate-700 rounded-xl px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-brand-400"
          rows={3}
          placeholder="Type your question..."
          value={question.text}
          onChange={(e) => update({ text: e.target.value })}
        />
      </div>

      <div className="flex items-center gap-4">
        <div className="flex-1">
          <label className="block text-sm font-medium text-slate-200 mb-1">Time limit</label>
          <select
            className="w-full border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
            value={question.timeLimitSeconds}
            onChange={(e) => update({ timeLimitSeconds: Number(e.target.value) })}
          >
            {[5, 10, 15, 20, 30, 45, 60, 90, 120].map((s) => (
              <option key={s} value={s}>{s}s</option>
            ))}
          </select>
        </div>
      </div>

      <MediaUploader currentUrl={question.mediaUrl} onUpload={(url) => update({ mediaUrl: url })} />

      <div>
        <label className="block text-sm font-medium text-slate-200 mb-2">
          Answers <span className="text-slate-500 font-normal">(click to mark all correct answers)</span>
        </label>
        <div className="grid grid-cols-2 gap-2">
          {question.options.map((option, i) => (
            <div
              key={i}
              className={clsx('relative border-2 rounded-xl p-2 cursor-pointer transition-all',
                option.correct ? OPTION_COLORS[i] + ' bg-opacity-10' : 'border-slate-700',
                option.correct && 'shadow-md'
              )}
              onClick={() => toggleCorrect(i)}
            >
              <input
                type="text"
                placeholder={`Option ${i + 1}`}
                className="w-full bg-transparent text-sm focus:outline-none"
                value={option.text}
                onChange={(e) => { e.stopPropagation(); updateOption(i, { text: e.target.value }) }}
                onClick={(e) => e.stopPropagation()}
              />
              {option.correct && (
                <span className="absolute top-1 right-2 text-xs text-green-600 font-bold">✓</span>
              )}
            </div>
          ))}
        </div>
        <p className={clsx('text-xs mt-2', correctCount === 0 ? 'text-danger' : 'text-slate-500')}>
          {correctCount === 0
            ? 'Mark at least one correct answer'
            : `${correctCount} correct answer${correctCount > 1 ? 's' : ''} — players must select exactly these`}
        </p>
      </div>
    </div>
  )
}
