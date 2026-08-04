import { useParams, useNavigate, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { adminApi } from '../adminApi'
import PageWrapper from '@components/layout/PageWrapper'
import Spinner from '@components/common/Spinner'
import Button from '@components/common/Button'
import { formatDate, formatDateTime } from '@utils/formatters'
import clsx from 'clsx'

export default function AdminUserDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'user', id],
    queryFn: () => adminApi.getUserDetail(id!).then((r) => r.data.data),
    enabled: !!id,
  })

  if (isLoading) return <Spinner fullScreen />
  if (!data) return null

  const { profile, organizations, groups, quizzesCreated, gamesHosted, gamesPlayed } = data

  return (
    <PageWrapper
      title={profile.displayName}
      subtitle={profile.email}
      actions={<Button variant="ghost" onClick={() => navigate('/admin')}>← Back to Admin</Button>}
    >
      <div className="flex flex-col gap-6">
        {/* Profile summary */}
        <div className="bg-[color:var(--color-surface)] rounded-2xl border border-slate-700 p-5 flex flex-wrap items-center gap-6">
          <div>
            <p className="text-xs text-slate-500">Role</p>
            <span className="text-xs bg-brand-500/20 text-brand-300 px-2 py-0.5 rounded-full">{profile.role}</span>
          </div>
          <div>
            <p className="text-xs text-slate-500">Status</p>
            <span className={clsx('text-xs font-semibold px-2 py-0.5 rounded-full',
              profile.enabled ? 'bg-success/15 text-emerald-300' : 'bg-red-100 text-red-600')}>
              {profile.enabled ? 'Active' : 'Suspended'}
            </span>
          </div>
          <div>
            <p className="text-xs text-slate-500">Joined</p>
            <p className="text-sm text-slate-200">{formatDate(profile.createdAt)}</p>
          </div>
        </div>

        {/* Organizations */}
        <Section title={`Organizations (${organizations.length})`}>
          {organizations.length === 0 ? <Empty text="Not a member of any organization" /> : (
            <div className="flex flex-col gap-1">
              {organizations.map((o) => (
                <RowLink key={o.id} to={`/admin/organizations/${o.id}`} primary={o.name}
                  secondary={`${o.memberCount} members · owner: ${o.ownerDisplayName}`} />
              ))}
            </div>
          )}
        </Section>

        {/* Groups */}
        <Section title={`Groups (${groups.length})`}>
          {groups.length === 0 ? <Empty text="Not a member of any group" /> : (
            <div className="flex flex-col gap-1">
              {groups.map((g) => (
                <RowLink key={g.id} to={`/admin/groups/${g.id}`} primary={g.name}
                  secondary={`${g.memberCount} members`} />
              ))}
            </div>
          )}
        </Section>

        {/* Quizzes created */}
        <Section title={`Quizzes created (${quizzesCreated.length})`}>
          {quizzesCreated.length === 0 ? <Empty text="Hasn't created any quizzes" /> : (
            <div className="flex flex-col gap-1">
              {quizzesCreated.map((q) => (
                <RowLink key={q.id} to={`/admin/quizzes/${q.id}`} primary={q.title}
                  secondary={`${q.questionCount} questions · ${q.isPublic ? 'Public' : 'Private'}`} />
              ))}
            </div>
          )}
        </Section>

        {/* Games hosted */}
        <Section title={`Games hosted (${gamesHosted.length})`}>
          {gamesHosted.length === 0 ? <Empty text="Hasn't hosted any games" /> : (
            <div className="flex flex-col gap-1">
              {gamesHosted.map((g) => (
                <RowLink key={g.id} to={`/reports/${g.id}`} primary={g.quizTitle}
                  secondary={`${g.playerCount} players · ${formatDateTime(g.playedAt)}`} />
              ))}
            </div>
          )}
        </Section>

        {/* Games played */}
        <Section title={`Games played (${gamesPlayed.length})`}>
          {gamesPlayed.length === 0 ? <Empty text="Hasn't played any games" /> : (
            <div className="flex flex-col gap-1">
              {gamesPlayed.map((g) => (
                <RowLink key={g.id} to={`/reports/${g.id}`} primary={g.quizTitle}
                  secondary={`hosted by ${g.hostDisplayName} · ${formatDateTime(g.playedAt)}`} />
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
