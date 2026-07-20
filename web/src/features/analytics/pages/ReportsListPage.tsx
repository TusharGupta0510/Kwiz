import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { analyticsApi, type GameSummary } from '../analyticsApi'
import PageWrapper from '@components/layout/PageWrapper'
import Spinner from '@components/common/Spinner'
import { formatDateTime } from '@utils/formatters'

// Average accuracy across a game's questions (0–100), or null if not recorded.
function avgAccuracy(g: GameSummary): number | null {
  if (!g.questions?.length) return null
  const sum = g.questions.reduce((acc, q) => acc + q.accuracyPercent, 0)
  return Math.round(sum / g.questions.length)
}

export default function ReportsListPage() {
  const navigate = useNavigate()

  const { data, isLoading } = useQuery({
    queryKey: ['reports', 'my'],
    queryFn: () => analyticsApi.listMy(0, 50).then((r) => r.data.data),
  })

  return (
    <PageWrapper title="Reports">
      <p className="text-slate-400 text-sm mb-6">{data?.totalElements ?? 0} quizzes conducted</p>

      {isLoading && <Spinner />}

      {!isLoading && data?.content.length === 0 && (
        <div className="text-center py-16 text-slate-500">
          <p className="text-4xl mb-4">📊</p>
          <p className="font-semibold text-slate-300">No reports yet</p>
          <p className="text-sm mt-1">Host a quiz and its report will appear here once it finishes</p>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {data?.content.map((g) => {
          const accuracy = avgAccuracy(g)
          return (
            <button
              key={g.id}
              onClick={() => navigate(`/reports/${g.id}`)}
              className="card-interactive text-left p-5"
            >
              <h3 className="font-bold font-display text-slate-100 truncate">{g.quizTitle || 'Untitled quiz'}</h3>
              <p className="text-xs text-slate-500 mt-1">{formatDateTime(g.playedAt)}</p>

              <div className="flex items-center gap-4 mt-4 text-sm">
                <div>
                  <p className="font-black font-display text-brand-300">{g.playerCount}</p>
                  <p className="text-xs text-slate-400">players</p>
                </div>
                <div>
                  <p className="font-black font-display text-brand-300">{g.questions?.length ?? 0}</p>
                  <p className="text-xs text-slate-400">questions</p>
                </div>
                <div>
                  <p className="font-black font-display text-brand-300">{accuracy === null ? '—' : `${accuracy}%`}</p>
                  <p className="text-xs text-slate-400">avg. correct</p>
                </div>
              </div>

              {g.podium[0] && (
                <p className="text-xs text-slate-400 mt-4">
                  🏆 <span className="font-semibold text-slate-200">{g.podium[0].nickname}</span>
                  {' · '}{g.podium[0].totalScore.toLocaleString()} pts
                </p>
              )}
            </button>
          )
        })}
      </div>
    </PageWrapper>
  )
}
