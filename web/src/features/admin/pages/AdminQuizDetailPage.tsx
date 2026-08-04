import { useParams, useNavigate, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { adminApi } from '../adminApi'
import PageWrapper from '@components/layout/PageWrapper'
import Spinner from '@components/common/Spinner'
import Button from '@components/common/Button'
import ExportButton from '@features/analytics/components/ExportButton'
import { formatDate, formatDateTime } from '@utils/formatters'
import clsx from 'clsx'

export default function AdminQuizDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'quiz', id],
    queryFn: () => adminApi.getQuizDetail(id!).then((r) => r.data.data),
    enabled: !!id,
  })

  if (isLoading) return <Spinner fullScreen />
  if (!data) return null

  const { quiz, playCount, recentGames, orgShares, assignments } = data

  return (
    <PageWrapper
      title={quiz.title}
      subtitle={quiz.description}
      actions={<Button variant="ghost" onClick={() => navigate('/admin')}>← Back to Admin</Button>}
    >
      <div className="flex flex-col gap-6">
        {/* Summary */}
        <div className="bg-[color:var(--color-surface)] rounded-2xl border border-slate-700 p-5 flex flex-wrap items-center gap-6">
          <div>
            <p className="text-xs text-slate-500">Host</p>
            <Link to={`/admin/users/${quiz.ownerId}`} className="text-sm text-brand-300 hover:underline">
              {quiz.ownerDisplayName}
            </Link>
          </div>
          <div>
            <p className="text-xs text-slate-500">Questions</p>
            <p className="text-sm text-slate-200">{quiz.questionCount}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Visibility</p>
            <span className={clsx('text-xs font-semibold px-2 py-0.5 rounded-full',
              quiz.isPublic ? 'bg-brand-500/20 text-brand-300' : 'bg-slate-700 text-slate-300')}>
              {quiz.isPublic ? 'Public' : 'Private'}
            </span>
          </div>
          <div>
            <p className="text-xs text-slate-500">Times played</p>
            <p className="text-sm text-slate-200">{playCount}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Created</p>
            <p className="text-sm text-slate-200">{quiz.createdAt ? formatDate(quiz.createdAt) : '—'}</p>
          </div>
        </div>

        {/* Questions */}
        <Section title={`Questions (${quiz.questions.length})`}>
          {quiz.questions.length === 0 ? <Empty text="No questions" /> : (
            <div className="flex flex-col gap-1">
              {quiz.questions.map((q, i) => (
                <div key={q.id ?? i} className="flex items-center justify-between px-3 py-2.5 rounded-xl">
                  <span className="text-sm text-slate-100 truncate">
                    <span className="text-slate-500 mr-2">Q{i + 1}</span>
                    {q.text || 'Untitled question'}
                  </span>
                  <span className="text-xs text-slate-500 shrink-0">{q.type} · {q.timeLimitSeconds}s</span>
                </div>
              ))}
            </div>
          )}
        </Section>

        {/* Org shares */}
        <Section title={`Shared with organizations (${orgShares.length})`}>
          {orgShares.length === 0 ? <Empty text="Not shared with any organization" /> : (
            <div className="flex flex-col gap-1">
              {orgShares.map((s) => (
                <RowLink key={s.id} to={`/admin/organizations/${s.orgId}`} primary={s.orgName}
                  secondary={s.groupId ? `Group: ${s.groupName} · ${s.permission}` : `Org-wide · ${s.permission}`} />
              ))}
            </div>
          )}
        </Section>

        {/* Assignments */}
        <Section title={`Assignments (${assignments.length})`}>
          {assignments.length === 0 ? <Empty text="Not assigned to anyone" /> : (
            <div className="flex flex-col gap-1">
              {assignments.map((a) => (
                a.groupId ? (
                  <RowLink key={a.id} to={`/admin/groups/${a.groupId}`} primary={a.groupName ?? 'Group'}
                    secondary={`Group in ${a.orgName}`} />
                ) : (
                  <RowLink key={a.id} to={`/admin/users/${a.assigneeId}`} primary={a.assigneeName ?? 'Member'}
                    secondary={`Assigned in ${a.orgName}`} />
                )
              ))}
            </div>
          )}
        </Section>

        {/* Recent games / reports */}
        <Section title={`Recent games (${recentGames.length})`}>
          {recentGames.length === 0 ? <Empty text="Never played" /> : (
            <div className="flex flex-col gap-1">
              {recentGames.map((g) => (
                <div key={g.id} className="flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-[color:var(--color-surface-2)] transition-colors">
                  <Link to={`/reports/${g.id}`} className="flex-1 min-w-0">
                    <span className="text-sm font-medium text-slate-100">{g.playerCount} players</span>
                    <span className="text-xs text-slate-500 ml-2">{formatDateTime(g.playedAt)}</span>
                  </Link>
                  <ExportButton resultId={g.id} />
                </div>
              ))}
            </div>
          )}
        </Section>
      </div>
    </PageWrapper>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-[color:var(--color-surface)] rounded-2xl border border-slate-700 overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-800">
        <h3 className="font-bold text-slate-100">{title}</h3>
      </div>
      <div className="p-3">{children}</div>
    </div>
  )
}

function Empty({ text }: { text: string }) {
  return <p className="text-sm text-slate-500 text-center py-4">{text}</p>
}

function RowLink({ to, primary, secondary }: { to: string; primary: string; secondary: string }) {
  return (
    <Link
      to={to}
      className="flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-[color:var(--color-surface-2)] transition-colors"
    >
      <span className="text-sm font-medium text-slate-100">{primary}</span>
      <span className="text-xs text-slate-500">{secondary}</span>
    </Link>
  )
}
