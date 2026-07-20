import { useQuery } from '@tanstack/react-query'
import { adminApi } from '../adminApi'
import Spinner from '@components/common/Spinner'

const METRIC_CARDS = [
  { key: 'totalUsers',          label: 'Total Users',          color: 'text-brand-400' },
  { key: 'totalQuizzes',        label: 'Total Quizzes',        color: 'text-brand-400' },
  { key: 'totalGamesPlayed',    label: 'Games Played',         color: 'text-green-600' },
  { key: 'activeGameSessions',  label: 'Active Sessions',      color: 'text-yellow-600' },
  { key: 'totalOrganizations',  label: 'Organizations',        color: 'text-pink-600' },
] as const

export default function LiveMetricsDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'metrics'],
    queryFn: () => adminApi.getMetrics().then((r) => r.data.data),
    refetchInterval: 10_000,
  })

  if (isLoading) return <Spinner />

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
      {METRIC_CARDS.map(({ key, label, color }) => (
        <div key={key} className="bg-[color:var(--color-surface)] rounded-2xl border border-slate-700 p-5 text-center">
          <p className={`text-3xl font-black ${color}`}>{data?.[key].toLocaleString() ?? '—'}</p>
          <p className="text-xs text-slate-400 mt-1">{label}</p>
        </div>
      ))}
    </div>
  )
}
