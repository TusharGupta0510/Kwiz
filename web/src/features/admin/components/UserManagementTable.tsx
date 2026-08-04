import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminApi } from '../adminApi'
import Button from '@components/common/Button'
import Spinner from '@components/common/Spinner'
import Pagination from '@components/common/Pagination'
import { formatDate } from '@utils/formatters'
import type { Role } from '@apptypes/user.types'
import clsx from 'clsx'

const ROLES: Role[] = ['PLAYER', 'CREATOR', 'ORG_ADMIN', 'SUPER_ADMIN']

export default function UserManagementTable() {
  const qc = useQueryClient()
  const navigate = useNavigate()
  const [page, setPage] = useState(0)
  const [search, setSearch] = useState('')
  const [role, setRole] = useState<Role | ''>('')
  const [enabled, setEnabled] = useState<'' | 'true' | 'false'>('')

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'users', page, search, role, enabled],
    queryFn: () => adminApi.listUsers(page, 20, search || undefined, role || undefined,
      enabled === '' ? undefined : enabled === 'true').then((r) => r.data.data),
  })

  const invalidate = () => qc.invalidateQueries({ queryKey: ['admin', 'users'] })
  const enableMutation = useMutation({ mutationFn: (id: string) => adminApi.enableUser(id), onSuccess: invalidate })
  const disableMutation = useMutation({ mutationFn: (id: string) => adminApi.disableUser(id), onSuccess: invalidate })

  return (
    <div className="bg-[color:var(--color-surface)] rounded-2xl border border-slate-700 overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-bold text-slate-100">Users ({data?.totalElements ?? 0})</h3>
        <div className="flex flex-wrap gap-2">
          <input
            type="text"
            placeholder="Search name or email…"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(0) }}
            className="border border-slate-700 rounded-lg px-3 py-1.5 text-sm bg-transparent focus:outline-none focus:ring-2 focus:ring-brand-400"
          />
          <select
            value={role}
            onChange={(e) => { setRole(e.target.value as Role | ''); setPage(0) }}
            className="border border-slate-700 rounded-lg px-3 py-1.5 text-sm bg-transparent focus:outline-none focus:ring-2 focus:ring-brand-400"
          >
            <option value="">All roles</option>
            {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
          <select
            value={enabled}
            onChange={(e) => { setEnabled(e.target.value as '' | 'true' | 'false'); setPage(0) }}
            className="border border-slate-700 rounded-lg px-3 py-1.5 text-sm bg-transparent focus:outline-none focus:ring-2 focus:ring-brand-400"
          >
            <option value="">All statuses</option>
            <option value="true">Active</option>
            <option value="false">Suspended</option>
          </select>
        </div>
      </div>

      {isLoading ? <div className="p-8 flex justify-center"><Spinner /></div> : (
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
                <tr
                  key={user.id}
                  onClick={() => navigate(`/admin/users/${user.id}`)}
                  className="border-t border-slate-800 hover:bg-[color:var(--color-surface-2)] cursor-pointer"
                >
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
                  <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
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
              {data?.content.length === 0 && (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-500">No users found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {data && <Pagination page={data.page} totalPages={data.totalPages} onPageChange={setPage} />}
    </div>
  )
}
