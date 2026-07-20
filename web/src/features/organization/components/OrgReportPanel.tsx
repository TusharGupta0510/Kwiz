import { useQuery } from '@tanstack/react-query'
import { orgApi } from '../orgApi'
import Spinner from '@components/common/Spinner'

interface OrgReportPanelProps {
  orgId: string
  isAdmin: boolean
}

export default function OrgReportPanel({ orgId, isAdmin }: OrgReportPanelProps) {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['org-report', orgId],
    queryFn: () => orgApi.orgReport(orgId).then((r) => r.data.data),
    enabled: isAdmin,
  })

  if (!isAdmin) {
    return <p className="text-sm text-slate-500">Only organization admins can view organization reports.</p>
  }
  if (isLoading) return <Spinner />
  if (isError || !data) return <p className="text-sm text-slate-500">Could not load report.</p>

  const stats = [
    { label: 'Quizzes', value: data.quizCount },
    { label: 'Games played', value: data.gamesPlayed },
    { label: 'Participants', value: data.totalParticipants },
    { label: 'Avg. score', value: Math.round(data.averageScore).toLocaleString() },
  ]

  return (
    <div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        {stats.map((s) => (
          <div key={s.label} className="bg-[color:var(--color-surface)] rounded-2xl border border-slate-700 p-4 text-center">
            <p className="text-2xl font-black text-brand-300">{s.value}</p>
            <p className="text-xs text-slate-400 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {data.quizzes.length === 0 ? (
        <p className="text-sm text-slate-500">
          No games have been played yet for quizzes shared with this organization.
        </p>
      ) : (
        <div className="border border-slate-700 rounded-2xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-[color:var(--color-surface-2)]">
              <tr>
                <th className="text-left px-4 py-3 font-semibold text-slate-300">Quiz</th>
                <th className="text-right px-4 py-3 font-semibold text-slate-300">Games</th>
                <th className="text-right px-4 py-3 font-semibold text-slate-300">Participants</th>
                <th className="text-right px-4 py-3 font-semibold text-slate-300">Avg score</th>
                <th className="text-right px-4 py-3 font-semibold text-slate-300">Avg correct</th>
              </tr>
            </thead>
            <tbody>
              {data.quizzes.map((q) => (
                <tr key={q.quizId} className="border-t border-slate-800 hover:bg-[color:var(--color-surface-2)]">
                  <td className="px-4 py-3 font-medium text-slate-100">{q.quizTitle || 'Untitled'}</td>
                  <td className="px-4 py-3 text-right">{q.gamesPlayed}</td>
                  <td className="px-4 py-3 text-right">{q.totalParticipants}</td>
                  <td className="px-4 py-3 text-right">{Math.round(q.averageScore).toLocaleString()}</td>
                  <td className="px-4 py-3 text-right">{Math.round(q.averageAccuracyPercent)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
