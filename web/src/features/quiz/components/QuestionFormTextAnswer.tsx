import type { Question } from '@apptypes/quiz.types'
import MediaUploader from './MediaUploader'

interface QuestionFormTextAnswerProps {
  question: Question
  onChange: (question: Question) => void
}

// No answer options — players type a free-text response. Not auto-scored (see
// GameSessionService.submitAnswer): the response is recorded for reports/export,
// designed so a future manual/AI grading pass can revisit it without a schema change.
export default function QuestionFormTextAnswer({ question, onChange }: QuestionFormTextAnswerProps) {
  const update = (patch: Partial<Question>) => onChange({ ...question, ...patch })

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
        <label className="block text-sm font-medium text-slate-200 mb-1">
          Placeholder text <span className="text-slate-500 font-normal">(optional)</span>
        </label>
        <input
          type="text"
          placeholder="e.g. Type your answer here…"
          className="w-full border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
          value={question.placeholderText ?? ''}
          onChange={(e) => update({ placeholderText: e.target.value || undefined })}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-200 mb-1">
          Character limit <span className="text-slate-500 font-normal">(optional)</span>
        </label>
        <input
          type="number"
          min={1}
          max={2000}
          placeholder="No limit"
          className="w-full border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
          value={question.characterLimit ?? ''}
          onChange={(e) => update({ characterLimit: e.target.value ? Number(e.target.value) : undefined })}
        />
      </div>

      <p className="text-xs text-slate-500">
        Text answers aren't auto-scored — players still see the question and can respond,
        but no points are awarded automatically. Responses are recorded in reports and exports.
      </p>
    </div>
  )
}
