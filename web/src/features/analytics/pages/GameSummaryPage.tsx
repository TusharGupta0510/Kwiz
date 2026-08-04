import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { analyticsApi } from '../analyticsApi'
import QuestionBreakdown from '../components/QuestionBreakdown'
import QuestionReport from '../components/QuestionReport'
import ExportButton from '../components/ExportButton'
import PodiumScreen from '@features/game/shared/PodiumScreen'
import PageWrapper from '@components/layout/PageWrapper'
import Spinner from '@components/common/Spinner'
import { formatDateTime } from '@utils/formatters'
import type { LeaderboardEntry } from '@apptypes/game.types'
import { useAuthStore } from '@app/store'

export default function GameSummaryPage() {
  const { id } = useParams<{ id: string }>()
  const isAdmin = useAuthStore((s) => s.role === 'SUPER_ADMIN')

  const { data: summary, isLoading } = useQuery({
    queryKey: ['analytics', id],
    queryFn: () => analyticsApi.getById(id!).then((r) => r.data.data),
    enabled: !!id,
  })

  if (isLoading) return <Spinner fullScreen />
  if (!summary) return null

  const podiumEntries: LeaderboardEntry[] = summary.podium.map((p) => ({
    rank: p.rank,
    playerId: p.playerId,
    nickname: p.nickname,
    score: p.totalScore,
  }))

  const questions = summary.questions ?? []
  const overallAccuracy = questions.length
    ? Math.round(questions.reduce((a, q) => a + q.accuracyPercent, 0) / questions.length)
    : null
  const hardest = questions.length
    ? questions.reduce((min, q) => (q.accuracyPercent < min.accuracyPercent ? q : min))
    : null

  return (
    <PageWrapper>
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div>
            {isAdmin ? (
              <Link to={`/admin/quizzes/${summary.quizId}`} className="text-2xl font-black text-slate-100 hover:underline hover:text-brand-300">
                {summary.quizTitle}
              </Link>
            ) : (
              <h1 className="text-2xl font-black text-slate-100">{summary.quizTitle}</h1>
            )}
            <p className="text-slate-400 text-sm mt-1">
              Hosted by{' '}
              {isAdmin ? (
                <Link to={`/admin/users/${summary.hostId}`} className="hover:underline hover:text-brand-300">
                  {summary.hostDisplayName}
                </Link>
              ) : summary.hostDisplayName}
              {' · '}{summary.playerCount} players · {formatDateTime(summary.playedAt)}
            </p>
          </div>
          <ExportButton resultId={summary.id} />
        </div>

        {/* Stats strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {[
            { label: 'Players', value: summary.playerCount },
            { label: 'Questions', value: questions.length },
            { label: 'Avg. correct', value: overallAccuracy === null ? '—' : `${overallAccuracy}%` },
            { label: 'Winner', value: summary.podium[0]?.nickname ?? '—' },
          ].map((stat) => (
            <div key={stat.label} className="bg-[color:var(--color-surface)] rounded-2xl border border-slate-700 p-4 text-center">
              <p className="text-2xl font-black text-brand-300">{stat.value}</p>
              <p className="text-xs text-slate-400 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Insight: hardest question */}
        {hardest && (
          <div className="mb-6 bg-amber-50 border border-amber-200 rounded-2xl p-4 text-sm">
            <span className="font-semibold text-amber-800">Toughest question:</span>{' '}
            <span className="text-amber-700">
              Q{hardest.questionIndex + 1} — “{hardest.questionText || 'Untitled'}” ({Math.round(hardest.accuracyPercent)}% correct)
            </span>
          </div>
        )}

        {/* Top scores chart */}
        <div className="mb-6">
          <QuestionBreakdown podium={summary.podium} />
        </div>

        {/* Question-wise report */}
        {questions.length > 0 && (
          <div className="mb-6">
            <h2 className="text-lg font-bold text-slate-100 mb-3">Question breakdown</h2>
            <div className="flex flex-col gap-4">
              {questions.map((q) => (
                <QuestionReport key={q.questionIndex} question={q} />
              ))}
            </div>
          </div>
        )}

        {/* Podium */}
        <div className="bg-gradient-to-b from-brand-700 to-brand-500 rounded-2xl overflow-hidden">
          <PodiumScreen entries={podiumEntries} />
        </div>
      </div>
    </PageWrapper>
  )
}
