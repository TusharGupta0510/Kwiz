import type { Question } from '@apptypes/quiz.types'
import clsx from 'clsx'
import MediaUploader from './MediaUploader'

interface QuestionFormTrueFalseProps {
  question: Question
  onChange: (question: Question) => void
}

export default function QuestionFormTrueFalse({ question, onChange }: QuestionFormTrueFalseProps) {
  const update = (patch: Partial<Question>) => onChange({ ...question, ...patch })

  const setCorrect = (value: 'true' | 'false') => {
    const options = [
      { id: question.options[0]?.id ?? '', text: 'True',  correct: value === 'true',  position: 0 },
      { id: question.options[1]?.id ?? '', text: 'False', correct: value === 'false', position: 1 },
    ]
    update({ options })
  }

  const correctValue = question.options.find((o) => o.correct)?.text?.toLowerCase()

  return (
    <div className="flex flex-col gap-4">
      <div>
        <label className="block text-sm font-medium text-slate-200 mb-1">Question</label>
        <textarea
          className="w-full border border-slate-700 rounded-xl px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-brand-400"
          rows={3}
          placeholder="Type your true/false statement..."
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
            {[5, 10, 15, 20, 30, 45, 60].map((s) => (
              <option key={s} value={s}>{s}s</option>
            ))}
          </select>
        </div>
      </div>

      <MediaUploader currentUrl={question.mediaUrl} onUpload={(url) => update({ mediaUrl: url })} />

      <div>
        <label className="block text-sm font-medium text-slate-200 mb-2">Correct answer</label>
        <div className="grid grid-cols-2 gap-3">
          {(['true', 'false'] as const).map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => setCorrect(val)}
              className={clsx(
                'py-4 rounded-2xl font-black text-lg transition-all capitalize',
                correctValue === val
                  ? val === 'true' ? 'bg-green-500 text-white shadow-lg scale-105' : 'bg-red-500 text-white shadow-lg scale-105'
                  : 'bg-[color:var(--color-surface-2)] text-slate-500 hover:bg-white/10'
              )}
            >
              {val}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
