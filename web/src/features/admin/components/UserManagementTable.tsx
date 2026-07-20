import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminApi } from '../adminApi'
import Button from '@components/common/Button'
import Spinner from '@components/common/Spinner'
import { formatDate } from '@utils/formatters'
import clsx from 'clsx'

export default function UserManagementTable() {
  const qc = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'users'],
    queryFn: () => adminApi.listUsers().then((r) => r.data.data),
  })

  const enableMutation = useMutation({
    mutationFn: (id: string) => adminApi.enableUser(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'users'] }),
  })

  const disableMutation = useMutation({
    mutationFn: (id: string) => adminApi.disableUser(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'users'] }),
  })

  if (isLoading) return <Spinner />

  return (
    <div className="bg-[color:var(--color-surface)] rounded-2xl border border-slate-700 overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-800">
        <h3 className="font-bold text-slate-100">Users ({data?.totalElements ?? 0})</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-[color:var(--color-surface-2)]">
            <tr>
              {['Name', 'Email', 'Role', 'Joined', 'Status', ''].map((h) => (
                <th key={h} className="text-left px-4 py-3 font-semibold text-slate-300">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data?.content.map((user) => (
              <tr key={user.id} className="border-t border-slate-800 hover:bg-[color:var(--color-surface-2)]">
                <td className="px-4 py-3 font-medium text-slate-100">{user.displayName}</td>
                <td className="px-4 py-3 text-slate-400">{user.email}</td>
                <td className="px-4 py-3">
                  <span className="text-xs bg-brand-500/20 text-brand-300 px-2 py-0.5 rounded-full">{user.role}</span>
                </td>
                <td className="px-4 py-3 text-slate-500">{formatDate(user.createdAt)}</td>
                <td className="px-4 py-3">
                  <span className={clsx('text-xs font-semibold px-2 py-0.5 rounded-full',
                    user.enabled ? 'bg-success/15 text-emerald-300' : 'bg-red-100 text-red-600'
                  )}>
                    {user.enabled ? 'Active' : 'Suspended'}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  {user.enabled ? (
                    <Button size="sm" variant="danger" onClick={() => disableMutation.mutate(user.id)}>
                      Suspend
                    </Button>
                  ) : (
                    <Button size="sm" variant="secondary" onClick={() => enableMutation.mutate(user.id)}>
                      Reinstate
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
