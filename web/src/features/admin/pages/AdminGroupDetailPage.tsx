import { useParams, useNavigate, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { adminApi } from '../adminApi'
import PageWrapper from '@components/layout/PageWrapper'
import Spinner from '@components/common/Spinner'
import Button from '@components/common/Button'

export default function AdminGroupDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'group', id],
    queryFn: () => adminApi.getGroupDetail(id!).then((r) => r.data.data),
    enabled: !!id,
  })

  if (isLoading) return <Spinner fullScreen />
  if (!data) return null

  const { group, organization, members, assignedQuizzes, gamesPlayed } = data

  return (
    <PageWrapper
      title={group.name}
      subtitle={group.description}
      actions={<Button variant="ghost" onClick={() => navigate('/admin')}>← Back to Admin</Button>}
    >
      <div className="flex flex-col gap-6">
        {/* Summary */}
        <div className="bg-[color:var(--color-surface)] rounded-2xl border border-slate-700 p-5 flex flex-wrap items-center gap-6">
          <div>
            <p className="text-xs text-slate-500">Organization</p>
            <Link to={`/admin/organizations/${organization.id}`} className="text-sm text-brand-300 hover:underline">
              {organization.name}
            </Link>
          </div>
          <div>
            <p className="text-xs text-slate-500">Members</p>
            <p className="text-sm text-slate-200">{group.memberCount}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Quizzes assigned</p>
            <p className="text-sm text-slate-200">{assignedQuizzes.length}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Games played</p>
            <p className="text-sm text-slate-200">{gamesPlayed}</p>
          </div>
        </div>

        {/* Members */}
        <Section title={`Members (${members.length})`}>
          {members.length === 0 ? <Empty text="No members" /> : (
            <div className="flex flex-col gap-1">
              {members.map((m) => (
                <RowLink key={m.userId} to={`/admin/users/${m.userId}`} primary={m.displayName} secondary={m.email} />
              ))}
            </div>
          )}
        </Section>

        {/* Assigned quizzes */}
        <Section title={`Assigned quizzes (${assignedQuizzes.length})`}>
          {assignedQuizzes.length === 0 ? <Empty text="No quizzes assigned to this group" /> : (
            <div className="flex flex-col gap-1">
              {assignedQuizzes.map((q) => (
                <RowLink key={q.id} to={`/admin/quizzes/${q.id}`} primary={q.title}
                  secondary={`${q.questionCount} questions`} />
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
