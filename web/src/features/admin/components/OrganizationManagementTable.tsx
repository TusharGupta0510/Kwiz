import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { adminApi } from '../adminApi'
import Spinner from '@components/common/Spinner'
import Pagination from '@components/common/Pagination'
import { formatDate } from '@utils/formatters'

export default function OrganizationManagementTable() {
  const navigate = useNavigate()
  const [page, setPage] = useState(0)
  const [search, setSearch] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'organizations', page, search],
    queryFn: () => adminApi.listOrganizations(page, 20, search || undefined).then((r) => r.data.data),
  })

  return (
    <div className="bg-[color:var(--color-surface)] rounded-2xl border border-slate-700 overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-bold text-slate-100">Organizations ({data?.totalElements ?? 0})</h3>
        <input
          type="text"
          placeholder="Search by name…"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(0) }}
          className="border border-slate-700 rounded-lg px-3 py-1.5 text-sm bg-transparent focus:outline-none focus:ring-2 focus:ring-brand-400"
        />
      </div>

      {isLoading ? <div className="p-8 flex justify-center"><Spinner /></div> : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[color:var(--color-surface-2)]">
              <tr>
                {['Name', 'Owner', 'Members', 'Created'].map((h) => (
                  <th key={h} className="text-left px-4 py-3 font-semibold text-slate-300">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data?.content.map((org) => (
                <tr
                  key={org.id}
                  onClick={() => navigate(`/admin/organizations/${org.id}`)}
                  className="border-t border-slate-800 hover:bg-[color:var(--color-surface-2)] cursor-pointer"
                >
                  <td className="px-4 py-3 font-medium text-slate-100">{org.name}</td>
                  <td className="px-4 py-3 text-slate-400">{org.ownerDisplayName}</td>
                  <td className="px-4 py-3 text-slate-400">{org.memberCount}</td>
                  <td className="px-4 py-3 text-slate-500">{formatDate(org.createdAt)}</td>
                </tr>
              ))}
              {data?.content.length === 0 && (
                <tr><td colSpan={4} className="px-4 py-8 text-center text-slate-500">No organizations found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {data && <Pagination page={data.page} totalPages={data.totalPages} onPageChange={setPage} />}
    </div>
  )
}
