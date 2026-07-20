import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import type { PodiumEntry } from '../analyticsApi'

interface QuestionBreakdownProps {
  podium: PodiumEntry[]
}

export default function QuestionBreakdown({ podium }: QuestionBreakdownProps) {
  const data = podium.map((p, i) => ({
    name: p.nickname,
    score: p.totalScore,
    fill: i === 0 ? '#fbbf24' : i === 1 ? '#9ca3af' : i === 2 ? '#b45309' : '#7c3aed',
  }))

  return (
    <div className="bg-[color:var(--color-surface)] rounded-2xl border border-slate-700 p-5">
      <h3 className="font-bold text-slate-100 mb-4">Top Scores</h3>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={data} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
          <XAxis dataKey="name" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} />
          <Tooltip formatter={(v: number) => v.toLocaleString()} />
          <Bar dataKey="score" radius={[6, 6, 0, 0]}>
            {data.map((entry, i) => (
              <Cell key={i} fill={entry.fill} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
