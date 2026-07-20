import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { orgApi } from '../orgApi'
import MemberList from '../components/MemberList'
import InviteMemberModal from '../components/InviteMemberModal'
import GroupsPanel from '../components/GroupsPanel'
import OrgReportPanel from '../components/OrgReportPanel'
import InviteLinkPanel from '../components/InviteLinkPanel'
import Button from '@components/common/Button'
import PageWrapper from '@components/layout/PageWrapper'
import Spinner from '@components/common/Spinner'
import { useAuthStore } from '@app/store'

type Tab = 'members' | 'groups' | 'invite' | 'reports'

export default function OrgDashboardPage() {
  const qc = useQueryClient()
  const userId = useAuthStore((s) => s.userId)
  const [selectedOrgId, setSelectedOrgId] = useState<string | null>(null)
  const [inviteOpen, setInviteOpen] = useState(false)
  const [tab, setTab] = useState<Tab>('members')
  const [creating, setCreating] = useState(false)
  const [newName, setNewName] = useState('')
  const [newDesc, setNewDesc] = useState('')
  const [joinCode, setJoinCode] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['orgs', 'my'],
    queryFn: () => orgApi.listMy().then((r) => r.data.data),
  })

  const createMutation = useMutation({
    mutationFn: () => orgApi.create(newName.trim(), newDesc.trim() || undefined),
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: ['orgs', 'my'] })
      setNewName(''); setNewDesc(''); setCreating(false)
      setSelectedOrgId(res.data.data.id)
    },
  })

  const joinMutation = useMutation({
    mutationFn: () => orgApi.joinByCode(joinCode.trim().toUpperCase()),
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: ['orgs', 'my'] })
      setJoinCode('')
      setSelectedOrgId(res.data.data.id)
    },
  })

  const selectedOrg = data?.content.find((o) => o.id === selectedOrgId)

  // Admin = the current user's membership role is OWNER/ADMIN. We derive it from the
  // member list rather than assuming owner-only (fixes the old owner-only gating).
  const { data: members } = useQuery({
    queryKey: ['org-members', selectedOrgId],
    queryFn: () => orgApi.getMembers(selectedOrgId!).then((r) => r.data.data),
    enabled: !!selectedOrgId,
  })
  const myRole = members?.find((m) => m.userId === userId)?.role
  const isAdmin = myRole === 'OWNER' || myRole === 'ADMIN'

  return (
    <PageWrapper title="Organizations">
      <div className="flex gap-6">
        {/* Org list + create */}
        <div className="w-64 shrink-0">
          {isLoading && <Spinner />}
          <div className="flex flex-col gap-2">
            {data?.content.map((org) => (
              <button
                key={org.id}
                onClick={() => { setSelectedOrgId(org.id); setTab('members') }}
                className={`text-left px-4 py-3 rounded-xl border transition-all ${
                  selectedOrgId === org.id
                    ? 'bg-brand-500/10 border-brand-300 text-brand-200'
                    : 'bg-[color:var(--color-surface)] border-slate-700 text-slate-200 hover:bg-[color:var(--color-surface-2)]'
                }`}
              >
                <p className="font-semibold text-sm">{org.name}</p>
                <p className="text-xs text-slate-500 mt-0.5">{org.memberCount} members</p>
              </button>
            ))}
            {!isLoading && data?.content.length === 0 && (
              <p className="text-sm text-slate-500 px-1">You're not in any organizations yet.</p>
            )}
          </div>

          {!creating ? (
            <Button size="sm" variant="ghost" className="mt-3 w-full" onClick={() => setCreating(true)}>
              + New Organization
            </Button>
          ) : (
            <div className="mt-3 flex flex-col gap-2 bg-[color:var(--color-surface)] border border-slate-700 rounded-xl p-3">
              <input
                autoFocus
                className="border border-slate-700 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
                placeholder="Organization name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
              />
              <textarea
                className="border border-slate-700 rounded-lg px-2 py-1.5 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-brand-400"
                rows={2}
                placeholder="Description (optional)"
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
              />
              <div className="flex gap-2">
                <Button size="sm" onClick={() => createMutation.mutate()}
                        loading={createMutation.isPending} disabled={!newName.trim()}>
                  Create
                </Button>
                <Button size="sm" variant="ghost" onClick={() => { setCreating(false); setNewName(''); setNewDesc('') }}>
                  Cancel
                </Button>
              </div>
              {createMutation.isError && (
                <p className="text-xs text-danger">Could not create organization.</p>
              )}
            </div>
          )}

          {/* Join an existing org by invite code */}
          <div className="mt-4 pt-4 border-t border-slate-700">
            <label className="block text-xs font-semibold text-slate-400 mb-1">Have an invite code?</label>
            <div className="flex gap-2">
              <input
                className="flex-1 border border-slate-700 rounded-lg px-2 py-1.5 text-sm font-mono uppercase tracking-wider focus:outline-none focus:ring-2 focus:ring-brand-400"
                placeholder="CODE"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && joinCode.trim() && joinMutation.mutate()}
              />
              <Button size="sm" onClick={() => joinMutation.mutate()} loading={joinMutation.isPending} disabled={!joinCode.trim()}>
                Join
              </Button>
            </div>
            {joinMutation.isError && <p className="text-xs text-danger mt-1">Invalid or expired code.</p>}
          </div>
        </div>

        {/* Detail panel */}
        <div className="flex-1">
          {selectedOrg ? (
            <>
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-100">{selectedOrg.name}</h2>
                  {selectedOrg.description && (
                    <p className="text-sm text-slate-400 mt-0.5">{selectedOrg.description}</p>
                  )}
                  <p className="text-xs text-slate-500 mt-1">
                    Your role: <span className="font-semibold">{myRole ?? '—'}</span>
                  </p>
                </div>
                {isAdmin && tab === 'members' && (
                  <Button size="sm" onClick={() => setInviteOpen(true)}>Invite Member</Button>
                )}
              </div>

              {/* Tabs */}
              <div className="flex gap-1 border-b border-slate-700 mb-4">
                {(['members', 'groups', ...(isAdmin ? ['invite'] as Tab[] : []), 'reports'] as Tab[]).map((t) => (
                  <button
                    key={t}
                    onClick={() => setTab(t)}
                    className={`px-4 py-2 text-sm font-medium capitalize border-b-2 -mb-px transition-colors ${
                      tab === t ? 'border-brand-600 text-brand-300' : 'border-transparent text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>

              {tab === 'members' && <MemberList orgId={selectedOrg.id} isAdmin={isAdmin} ownerId={selectedOrg.ownerId} />}
              {tab === 'groups' && <GroupsPanel orgId={selectedOrg.id} isAdmin={isAdmin} />}
              {tab === 'invite' && isAdmin && <InviteLinkPanel orgId={selectedOrg.id} />}
              {tab === 'reports' && <OrgReportPanel orgId={selectedOrg.id} isAdmin={isAdmin} />}

              <InviteMemberModal
                orgId={selectedOrg.id}
                open={inviteOpen}
                onClose={() => setInviteOpen(false)}
              />
            </>
          ) : (
            <div className="flex items-center justify-center h-48 text-slate-500">
              <p>Select an organization, or create one to get started</p>
            </div>
          )}
        </div>
      </div>
    </PageWrapper>
  )
}
