import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { adminApi } from '../adminApi'
import Spinner from '@components/common/Spinner'
import Pagination from '@components/common/Pagination'
import { formatDate } from '@utils/formatters'
import clsx from 'clsx'

// Read-only per the spec — no edit/delete actions here (quiz removal for
// moderation reasons already lives in ContentModerationPanel).
export default function QuizManagementTable() {
  const navigate = useNavigate()
  const [page, setPage] = useState(0)
  const [search, setSearch] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'quizzes', page, search],
    queryFn: () => adminApi.listQuizzes(page, 20, search || undefined).then((r) => r.data.data),
  })

  return (
    <div className="bg-[color:var(--color-surface)] rounded-2xl border border-slate-700 overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-bold text-slate-100">All Quizzes ({data?.totalElements ?? 0})</h3>
        <input
          type="text"
          placeholder="Search by title…"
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
                {['Title', 'Owner', 'Questions', 'Visibility', 'Created'].map((h) => (
                  <th key={h} className="text-left px-4 py-3 font-semibold text-slate-300">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data?.content.map((quiz) => (
                <tr
                  key={quiz.id}
                  onClick={() => navigate(`/admin/quizzes/${quiz.id}`)}
                  className="border-t border-slate-800 hover:bg-[color:var(--color-surface-2)] cursor-pointer"
                >
                  <td className="px-4 py-3 font-medium text-slate-100">{quiz.title}</td>
                  <td className="px-4 py-3 text-slate-400">
                    <Link to={`/admin/users/${quiz.ownerId}`} onClick={(e) => e.stopPropagation()} className="hover:underline hover:text-brand-300">
                      {quiz.ownerDisplayName}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-slate-400">{quiz.questionCount}</td>
                  <td className="px-4 py-3">
                    <span className={clsx('text-xs font-semibold px-2 py-0.5 rounded-full',
                      quiz.isPublic ? 'bg-brand-500/20 text-brand-300' : 'bg-slate-700 text-slate-300'
                    )}>
                      {quiz.isPublic ? 'Public' : 'Private'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-500">{quiz.createdAt ? formatDate(quiz.createdAt) : '—'}</td>
                </tr>
              ))}
              {data?.content.length === 0 && (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-500">No quizzes found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {data && <Pagination page={data.page} totalPages={data.totalPages} onPageChange={setPage} />}
    </div>
  )
}
