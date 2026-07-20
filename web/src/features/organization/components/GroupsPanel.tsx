import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { orgApi } from '../orgApi'
import Button from '@components/common/Button'
import Spinner from '@components/common/Spinner'

interface GroupsPanelProps {
  orgId: string
  isAdmin: boolean
}

export default function GroupsPanel({ orgId, isAdmin }: GroupsPanelProps) {
  const qc = useQueryClient()
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null)
  const [newGroup, setNewGroup] = useState('')
  const [addUserId, setAddUserId] = useState('')

  const { data: groups, isLoading } = useQuery({
    queryKey: ['org-groups', orgId],
    queryFn: () => orgApi.listGroups(orgId).then((r) => r.data.data),
  })
  const { data: orgMembers } = useQuery({
    queryKey: ['org-members', orgId],
    queryFn: () => orgApi.getMembers(orgId).then((r) => r.data.data),
  })
  const { data: groupMembers } = useQuery({
    queryKey: ['group-members', selectedGroupId],
    queryFn: () => orgApi.getGroupMembers(selectedGroupId!).then((r) => r.data.data),
    enabled: !!selectedGroupId,
  })

  const refetchGroups = () => qc.invalidateQueries({ queryKey: ['org-groups', orgId] })
  const refetchGroupMembers = () => qc.invalidateQueries({ queryKey: ['group-members', selectedGroupId] })

  const createGroup = useMutation({
    mutationFn: () => orgApi.createGroup(orgId, newGroup.trim()),
    onSuccess: () => { refetchGroups(); setNewGroup('') },
  })
  const deleteGroup = useMutation({
    mutationFn: (groupId: string) => orgApi.deleteGroup(groupId),
    onSuccess: () => { refetchGroups(); setSelectedGroupId(null) },
  })
  const addMember = useMutation({
    mutationFn: (userId: string) => orgApi.addGroupMember(selectedGroupId!, userId),
    onSuccess: () => { refetchGroupMembers(); refetchGroups(); setAddUserId('') },
  })
  const removeMember = useMutation({
    mutationFn: (userId: string) => orgApi.removeGroupMember(selectedGroupId!, userId),
    onSuccess: () => { refetchGroupMembers(); refetchGroups() },
  })

  if (isLoading) return <Spinner />

  const selectedGroup = groups?.find((g) => g.id === selectedGroupId)
  // org members not already in the selected group (candidates to add)
  const candidateMembers = orgMembers?.filter(
    (m) => !groupMembers?.some((gm) => gm.userId === m.userId)
  ) ?? []

  return (
    <div className="flex gap-6">
      {/* Group list */}
      <div className="w-56 shrink-0">
        <div className="flex flex-col gap-2">
          {groups?.map((g) => (
            <button
              key={g.id}
              onClick={() => setSelectedGroupId(g.id)}
              className={`text-left px-3 py-2 rounded-lg border transition-all ${
                selectedGroupId === g.id
                  ? 'bg-brand-500/10 border-brand-300 text-brand-200'
                  : 'bg-[color:var(--color-surface)] border-slate-700 text-slate-200 hover:bg-[color:var(--color-surface-2)]'
              }`}
            >
              <p className="font-semibold text-sm">{g.name}</p>
              <p className="text-xs text-slate-500">{g.memberCount} members</p>
            </button>
          ))}
          {groups?.length === 0 && <p className="text-sm text-slate-500 px-1">No groups yet.</p>}
        </div>

        {isAdmin && (
          <div className="mt-3 flex gap-2">
            <input
              className="flex-1 border border-slate-700 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
              placeholder="New group"
              value={newGroup}
              onChange={(e) => setNewGroup(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && newGroup.trim() && createGroup.mutate()}
            />
            <Button size="sm" onClick={() => createGroup.mutate()} loading={createGroup.isPending} disabled={!newGroup.trim()}>
              Add
            </Button>
          </div>
        )}
        {createGroup.isError && <p className="text-xs text-danger mt-1">Name already exists?</p>}
      </div>

      {/* Group members */}
      <div className="flex-1">
        {selectedGroup ? (
          <>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-slate-100">{selectedGroup.name}</h3>
              {isAdmin && (
                <Button size="sm" variant="danger" onClick={() => deleteGroup.mutate(selectedGroup.id)}>
                  Delete group
                </Button>
              )}
            </div>

            {isAdmin && (
              <div className="flex gap-2 mb-3">
                <select
                  value={addUserId}
                  onChange={(e) => setAddUserId(e.target.value)}
                  className="flex-1 border border-slate-700 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
                >
                  <option value="">Add a member…</option>
                  {candidateMembers.map((m) => (
                    <option key={m.userId} value={m.userId}>{m.displayName} ({m.email})</option>
                  ))}
                </select>
                <Button size="sm" onClick={() => addUserId && addMember.mutate(addUserId)}
                        loading={addMember.isPending} disabled={!addUserId}>
                  Add
                </Button>
              </div>
            )}

            <div className="border border-slate-700 rounded-2xl overflow-hidden">
              <table className="w-full text-sm">
                <tbody>
                  {groupMembers?.map((m) => (
                    <tr key={m.userId} className="border-t border-slate-800 first:border-t-0 hover:bg-[color:var(--color-surface-2)]">
                      <td className="px-4 py-2.5 font-medium text-slate-100">{m.displayName}</td>
                      <td className="px-4 py-2.5 text-slate-400">{m.email}</td>
                      {isAdmin && (
                        <td className="px-4 py-2.5 text-right">
                          <Button size="sm" variant="ghost" onClick={() => removeMember.mutate(m.userId)}>
                            Remove
                          </Button>
                        </td>
                      )}
                    </tr>
                  ))}
                  {groupMembers?.length === 0 && (
                    <tr><td className="px-4 py-3 text-slate-500" colSpan={3}>No members in this group yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <div className="flex items-center justify-center h-40 text-slate-500">
            <p>Select a group to manage its members</p>
          </div>
        )}
      </div>
    </div>
  )
}
