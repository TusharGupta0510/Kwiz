import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { adminApi } from '../adminApi'
import Spinner from '@components/common/Spinner'
import Pagination from '@components/common/Pagination'
import { formatDateTime } from '@utils/formatters'

export default function GameManagementTable() {
  const navigate = useNavigate()
  const [page, setPage] = useState(0)
  const [search, setSearch] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'games', page, search],
    queryFn: () => adminApi.listGames(page, 20, search || undefined).then((r) => r.data.data),
  })

  return (
    <div className="bg-[color:var(--color-surface)] rounded-2xl border border-slate-700 overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-bold text-slate-100">Games ({data?.totalElements ?? 0})</h3>
        <input
          type="text"
          placeholder="Search by quiz or host…"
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
                {['Quiz', 'Host', 'Participants', 'Status', 'Played'].map((h) => (
                  <th key={h} className="text-left px-4 py-3 font-semibold text-slate-300">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data?.content.map((game) => (
                <tr
                  key={game.id}
                  onClick={() => navigate(`/reports/${game.id}`)}
                  className="border-t border-slate-800 hover:bg-[color:var(--color-surface-2)] cursor-pointer"
                >
                  <td className="px-4 py-3 font-medium text-slate-100">
                    <Link to={`/admin/quizzes/${game.quizId}`} onClick={(e) => e.stopPropagation()} className="hover:underline hover:text-brand-300">
                      {game.quizTitle}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-slate-400">
                    <Link to={`/admin/users/${game.hostId}`} onClick={(e) => e.stopPropagation()} className="hover:underline hover:text-brand-300">
                      {game.hostDisplayName}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-slate-400">{game.playerCount}</td>
                  <td className="px-4 py-3">
                    <span className="text-xs bg-success/15 text-emerald-300 px-2 py-0.5 rounded-full">Finished</span>
                  </td>
                  <td className="px-4 py-3 text-slate-500">{formatDateTime(game.playedAt)}</td>
                </tr>
              ))}
              {data?.content.length === 0 && (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-500">No games found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {data && <Pagination page={data.page} totalPages={data.totalPages} onPageChange={setPage} />}
    </div>
  )
}
