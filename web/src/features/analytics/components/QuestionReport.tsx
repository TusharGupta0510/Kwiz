import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts'
import clsx from 'clsx'
import type { QuestionStat } from '../analyticsApi'

interface QuestionReportProps {
  question: QuestionStat
}

const CORRECT = '#22c55e'
const INCORRECT = '#ef4444'
const OPTION_COLORS = ['#e21b3c', '#1368ce', '#26890c', '#ffa602', '#7c3aed', '#0ea5e9']

export default function QuestionReport({ question }: QuestionReportProps) {
  const { correctAnswers, incorrectAnswers, totalAnswers, accuracyPercent, options, textResponses } = question

  const pieData = [
    { name: 'Correct', value: correctAnswers, fill: CORRECT },
    { name: 'Incorrect', value: incorrectAnswers, fill: INCORRECT },
  ].filter((d) => d.value > 0)

  const maxPicks = Math.max(1, ...options.map((o) => o.pickCount))

  // TEXT_ANSWER questions have no options — nothing to build a correct/incorrect
  // pie or per-option distribution from. Not auto-scored, so show responses
  // instead of a misleading 0%-correct badge.
  if (options.length === 0) {
    return (
      <div className="bg-[color:var(--color-surface)] rounded-2xl border border-slate-700 p-5">
        <div className="flex items-start justify-between gap-4 mb-4">
          <h3 className="font-bold text-slate-100">
            <span className="text-slate-500 mr-2">Q{question.questionIndex + 1}</span>
            {question.questionText || 'Untitled question'}
          </h3>
          <span className="shrink-0 text-xs font-bold px-2 py-1 rounded-full bg-brand-500/15 text-brand-300">
            Text answer
          </span>
        </div>
        {textResponses.length === 0 ? (
          <p className="text-sm text-slate-500 text-center py-8">No responses submitted</p>
        ) : (
          <div className="flex flex-col gap-2">
            {textResponses.map((r) => (
              <div key={r.playerId} className="flex items-start gap-3 rounded-xl bg-[color:var(--color-surface-2)] px-3 py-2">
                <span className="text-sm font-semibold text-slate-200 shrink-0">{r.nickname}</span>
                <span className="text-sm text-slate-400">{r.answerText || <em className="text-slate-600">Not answered</em>}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="bg-[color:var(--color-surface)] rounded-2xl border border-slate-700 p-5">
      <div className="flex items-start justify-between gap-4 mb-4">
        <h3 className="font-bold text-slate-100">
          <span className="text-slate-500 mr-2">Q{question.questionIndex + 1}</span>
          {question.questionText || 'Untitled question'}
        </h3>
        <span className={clsx(
          'shrink-0 text-xs font-bold px-2 py-1 rounded-full',
          accuracyPercent >= 66 ? 'bg-success/15 text-emerald-300'
            : accuracyPercent >= 33 ? 'bg-amber-100 text-amber-700'
            : 'bg-red-100 text-red-700'
        )}>
          {Math.round(accuracyPercent)}% correct
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
        {/* Correct vs incorrect pie */}
        <div>
          {totalAnswers === 0 ? (
            <p className="text-sm text-slate-500 text-center py-8">No answers submitted</p>
          ) : (
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={70}
                  paddingAngle={2}
                >
                  {pieData.map((d, i) => <Cell key={i} fill={d.fill} />)}
                </Pie>
                <Tooltip formatter={(v: number, n) => [`${v} player${v === 1 ? '' : 's'}`, n]} />
                <Legend iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Per-option pick distribution */}
        <div className="flex flex-col gap-2">
          {options.map((o, i) => {
            const pct = totalAnswers === 0 ? 0 : Math.round((o.pickCount / totalAnswers) * 100)
            return (
              <div key={i} className="text-sm">
                <div className="flex items-center justify-between mb-0.5">
                  <span className={clsx('truncate', o.correct ? 'font-semibold text-slate-100' : 'text-slate-300')}>
                    {o.correct && <span className="text-green-600 mr-1">✓</span>}
                    {o.text || `Option ${i + 1}`}
                  </span>
                  <span className="text-slate-500 shrink-0 ml-2">{o.pickCount} · {pct}%</span>
                </div>
                <div className="h-2 rounded-full bg-[color:var(--color-surface-2)] overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${(o.pickCount / maxPicks) * 100}%`, backgroundColor: o.correct ? CORRECT : OPTION_COLORS[i % OPTION_COLORS.length] }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <p className="text-xs text-slate-500 mt-4">
        {correctAnswers} of {totalAnswers} answered correctly
      </p>
    </div>
  )
}
