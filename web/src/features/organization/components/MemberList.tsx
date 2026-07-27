import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { orgApi, type OrgRole } from '../orgApi'
import Spinner from '@components/common/Spinner'
import Button from '@components/common/Button'
import Avatar from '@components/common/Avatar'

interface MemberListProps {
  orgId: string
  isAdmin: boolean
  ownerId: string
}

export default function MemberList({ orgId, isAdmin, ownerId }: MemberListProps) {
  const qc = useQueryClient()

  const { data: members, isLoading } = useQuery({
    queryKey: ['org-members', orgId],
    queryFn: () => orgApi.getMembers(orgId).then((r) => r.data.data),
  })

  const invalidate = () => qc.invalidateQueries({ queryKey: ['org-members', orgId] })

  const removeMutation = useMutation({
    mutationFn: (userId: string) => orgApi.removeMember(orgId, userId),
    onSuccess: invalidate,
  })
  const roleMutation = useMutation({
    mutationFn: ({ userId, role }: { userId: string; role: OrgRole }) => orgApi.updateRole(orgId, userId, role),
    onSuccess: invalidate,
  })

  if (isLoading) return <Spinner />

  return (
    <div className="border border-slate-700 rounded-2xl overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-[color:var(--color-surface-2)]">
          <tr>
            <th className="text-left px-4 py-3 font-semibold text-slate-300">Name</th>
            <th className="text-left px-4 py-3 font-semibold text-slate-300">Email</th>
            <th className="text-left px-4 py-3 font-semibold text-slate-300">Role</th>
            {isAdmin && <th className="px-4 py-3" />}
          </tr>
        </thead>
        <tbody>
          {members?.map((m) => {
            const isOwner = m.userId === ownerId
            return (
              <tr key={m.userId} className="border-t border-slate-800 hover:bg-[color:var(--color-surface-2)]">
                <td className="px-4 py-3 font-medium text-slate-100">
                  <span className="flex items-center gap-2.5">
                    <Avatar src={m.avatarUrl} name={m.displayName} size="xs" />
                    {m.displayName}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-400">{m.email}</td>
                <td className="px-4 py-3">
                  {isAdmin && !isOwner ? (
                    <select
                      value={m.role}
                      onChange={(e) => roleMutation.mutate({ userId: m.userId, role: e.target.value as OrgRole })}
                      className="text-xs border border-slate-700 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-brand-400"
                    >
                      <option value="MEMBER">MEMBER</option>
                      <option value="ADMIN">ADMIN</option>
                    </select>
                  ) : (
                    <span className="text-xs bg-brand-500/20 text-brand-300 px-2 py-0.5 rounded-full font-medium">
                      {m.role}
                    </span>
                  )}
                </td>
                {isAdmin && (
                  <td className="px-4 py-3 text-right">
                    {!isOwner && (
                      <Button size="sm" variant="danger" onClick={() => removeMutation.mutate(m.userId)}>
                        Remove
                      </Button>
                    )}
                  </td>
                )}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
