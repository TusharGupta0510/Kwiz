import { useParams, useNavigate, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { adminApi } from '../adminApi'
import PageWrapper from '@components/layout/PageWrapper'
import Spinner from '@components/common/Spinner'
import Button from '@components/common/Button'
import { formatDate } from '@utils/formatters'

export default function AdminOrgDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'organization', id],
    queryFn: () => adminApi.getOrganizationDetail(id!).then((r) => r.data.data),
    enabled: !!id,
  })

  if (isLoading) return <Spinner fullScreen />
  if (!data) return null

  const { organization, members, groups, quizCount, gamesPlayed } = data

  return (
    <PageWrapper
      title={organization.name}
      subtitle={organization.description}
      actions={<Button variant="ghost" onClick={() => navigate('/admin')}>← Back to Admin</Button>}
    >
      <div className="flex flex-col gap-6">
        {/* Summary */}
        <div className="bg-[color:var(--color-surface)] rounded-2xl border border-slate-700 p-5 flex flex-wrap items-center gap-6">
          <div>
            <p className="text-xs text-slate-500">Owner</p>
            <Link to={`/admin/users/${organization.ownerId}`} className="text-sm text-brand-300 hover:underline">
              {organization.ownerDisplayName}
            </Link>
          </div>
          <div>
            <p className="text-xs text-slate-500">Members</p>
            <p className="text-sm text-slate-200">{organization.memberCount}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Quizzes shared</p>
            <p className="text-sm text-slate-200">{quizCount}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Games played</p>
            <p className="text-sm text-slate-200">{gamesPlayed}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Created</p>
            <p className="text-sm text-slate-200">{formatDate(organization.createdAt)}</p>
          </div>
        </div>

        {/* Members */}
        <Section title={`Members (${members.length})`}>
          {members.length === 0 ? <Empty text="No members" /> : (
            <div className="flex flex-col gap-1">
              {members.map((m) => (
                <RowLink key={m.userId} to={`/admin/users/${m.userId}`} primary={m.displayName}
                  secondary={`${m.email} · ${m.role}`} />
              ))}
            </div>
          )}
        </Section>

        {/* Groups */}
        <Section title={`Groups (${groups.length})`}>
          {groups.length === 0 ? <Empty text="No groups" /> : (
            <div className="flex flex-col gap-1">
              {groups.map((g) => (
                <RowLink key={g.id} to={`/admin/groups/${g.id}`} primary={g.name}
                  secondary={`${g.memberCount} members`} />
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
