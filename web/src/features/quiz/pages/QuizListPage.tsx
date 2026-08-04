import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { quizApi } from '../quizApi'
import QuizCard from '../components/QuizCard'
import Button from '@components/common/Button'
import Icon from '@components/common/Icon'
import Logo from '@components/common/Logo'
import StatTile from '@components/common/StatTile'
import { SkeletonCard } from '@components/common/Skeleton'
import PageWrapper from '@components/layout/PageWrapper'
import { useAuthStore } from '@app/store'
import type { ProblemDetail } from '@apptypes/api.types'

export default function QuizListPage() {
  const navigate = useNavigate()
  const qc = useQueryClient()
  const displayName = useAuthStore((s) => s.displayName)

  const { data, isLoading } = useQuery({
    queryKey: ['quizzes', 'my'],
    queryFn: () => quizApi.listMy().then((r) => r.data.data),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => quizApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['quizzes', 'my'] }),
  })
  const deleteError = deleteMutation.isError
    ? (deleteMutation.error as unknown as ProblemDetail)?.detail ?? 'Failed to delete quiz'
    : null

  const quizzes = data?.content ?? []
  const totalQuestions = quizzes.reduce((n, q) => n + (q.questionCount ?? 0), 0)
  const publicCount = quizzes.filter((q) => q.isPublic).length

  return (
    <PageWrapper>
      {/* Hero */}
      <div className="relative overflow-hidden rounded-3xl p-7 md:p-10 mb-6 shadow-[var(--shadow-lift)] border border-[color:var(--color-hairline)]
                      bg-[radial-gradient(120%_140%_at_0%_0%,_#0d3a82_0%,_#0b1120_55%)]">
        <div className="absolute -right-12 -top-12 w-64 h-64 rounded-full bg-brand-600/30 blur-3xl" />
        <div className="absolute right-32 -bottom-10 w-40 h-40 rounded-full bg-accent-amber/15 blur-3xl" />
        <div className="relative flex flex-col md:flex-row md:items-end md:justify-between gap-5">
          <div>
            <p className="text-brand-200/80 text-sm font-medium tracking-wide">Welcome back{displayName ? `, ${displayName.split(' ')[0]}` : ''} 👋</p>
            <Logo size="xl" className="mt-2" />
            <p className="text-slate-300 mt-4 max-w-md">Build a quiz, host a live game, and see how everyone does — <span className="accent-text font-semibold">in real time</span>.</p>
          </div>
          <button
            onClick={() => navigate('/quizzes/new')}
            className="inline-flex items-center gap-2 gradient-brand text-white font-bold rounded-xl px-5 py-3 shadow-[var(--shadow-glow)] hover:-translate-y-0.5 hover:brightness-110 active:scale-95 transition-all self-start md:self-auto"
          >
            <Icon name="plus" className="w-5 h-5" /> New Quiz
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <StatTile label="Total quizzes" value={data?.totalElements ?? 0} tone="brand" icon={<Icon name="quizzes" className="w-6 h-6" />} />
        <StatTile label="Questions" value={totalQuestions} tone="amber" icon={<Icon name="sparkles" className="w-6 h-6" />} />
        <StatTile label="Public" value={publicCount} tone="cyan" icon={<Icon name="discover" className="w-6 h-6" />} />
      </div>

      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold font-display">Your quizzes</h2>
      </div>

      {deleteError && (
        <p className="text-sm text-danger bg-danger/10 rounded-lg px-3 py-2 mb-4">{deleteError}</p>
      )}

      {/* Loading skeletons */}
      {isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      )}

      {/* Empty state */}
      {!isLoading && quizzes.length === 0 && (
        <div className="card p-12 text-center animate-in">
          <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-2xl gradient-brand text-white text-3xl shadow-[var(--shadow-glow)]">🎯</div>
          <p className="font-bold font-display text-lg">No quizzes yet</p>
          <p className="text-sm text-slate-400 mt-1 mb-5">Create your first quiz — it only takes a minute.</p>
          <Button onClick={() => navigate('/quizzes/new')}><Icon name="plus" className="w-4 h-4" /> Create quiz</Button>
        </div>
      )}

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {quizzes.map((quiz, i) => (
          <div key={quiz.id} className="animate-in" style={{ animationDelay: `${i * 40}ms` }}>
            <QuizCard
              quiz={quiz}
              onDelete={() => quiz.id && deleteMutation.mutate(quiz.id)}
              deleting={deleteMutation.isPending && deleteMutation.variables === quiz.id}
            />
          </div>
        ))}
      </div>
    </PageWrapper>
  )
}
