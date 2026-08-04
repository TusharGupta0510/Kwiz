import { useState, useLayoutEffect, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import Button from '@components/common/Button'
import Spinner from '@components/common/Spinner'
import { orgApi, type SharePermission } from '@features/organization/orgApi'

interface ShareQuizModalProps {
  quizId: string
  quizTitle: string
  open: boolean
  onClose: () => void
  anchorRef: React.RefObject<HTMLElement | null>
  triggerRef?: React.RefObject<HTMLElement | null>
}

const ORG_WIDE = '__org__'
const POPOVER_WIDTH = 360

export default function ShareQuizModal({ quizId, quizTitle, open, onClose, anchorRef, triggerRef }: ShareQuizModalProps) {
  const qc = useQueryClient()
  const [orgId, setOrgId] = useState('')
  const [target, setTarget] = useState(ORG_WIDE) // ORG_WIDE or a group id
  const [permission, setPermission] = useState<SharePermission>('VIEW')
  const [mode, setMode] = useState<'share' | 'assign'>('share')
  const [assigneeId, setAssigneeId] = useState('')

  const { data: orgs } = useQuery({
    queryKey: ['orgs', 'my'],
    queryFn: () => orgApi.listMy().then((r) => r.data.data),
    enabled: open,
  })
  const { data: groups } = useQuery({
    queryKey: ['org-groups', orgId],
    queryFn: () => orgApi.listGroups(orgId).then((r) => r.data.data),
    enabled: open && !!orgId,
  })
  const { data: members } = useQuery({
    queryKey: ['org-members', orgId],
    queryFn: () => orgApi.getMembers(orgId).then((r) => r.data.data),
    enabled: open && !!orgId && mode === 'assign',
  })
  const { data: shares } = useQuery({
    queryKey: ['quiz-shares', quizId],
    queryFn: () => orgApi.getShares(quizId).then((r) => r.data.data),
    enabled: open,
  })

  const invalidateShares = () => qc.invalidateQueries({ queryKey: ['quiz-shares', quizId] })

  const shareMutation = useMutation({
    mutationFn: () => orgApi.shareQuiz(quizId, orgId, target === ORG_WIDE ? null : target, permission),
    onSuccess: invalidateShares,
  })
  const unshareMutation = useMutation({
    mutationFn: (shareId: string) => orgApi.unshare(shareId),
    onSuccess: invalidateShares,
  })
  const assignMutation = useMutation({
    mutationFn: () => orgApi.assignQuiz(quizId, orgId,
      target === ORG_WIDE ? { assigneeId } : { groupId: target }),
    onSuccess: () => { /* assignments have no list here; just clear */ },
  })

  const canSubmit = !!orgId && (mode === 'share'
    ? true
    : (target !== ORG_WIDE || !!assigneeId))

  const popoverRef = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null)

  // Center the popover over the card it belongs to, using absolute (document)
  // coordinates so the page grows/scrolls to reveal any overflow instead of
  // the popover being pinned/clipped to the viewport.
  useLayoutEffect(() => {
    if (!open) return
    const reposition = () => {
      const anchor = anchorRef.current
      const pop = popoverRef.current
      if (!anchor) return
      const r = anchor.getBoundingClientRect()
      const margin = 8
      const scrollX = window.scrollX
      const scrollY = window.scrollY
      const cardCenterX = r.left + scrollX + r.width / 2
      const cardCenterY = r.top + scrollY + r.height / 2
      const popH = pop?.offsetHeight ?? 0

      let left = cardCenterX - POPOVER_WIDTH / 2
      // Keep within the document horizontally.
      const maxLeft = scrollX + window.innerWidth - POPOVER_WIDTH - margin
      left = Math.max(scrollX + margin, Math.min(left, maxLeft))

      // Vertically centered on the card; never above the top of the document.
      let top = cardCenterY - popH / 2
      top = Math.max(margin, top)

      setPos({ top, left })
    }
    reposition()
    window.addEventListener('resize', reposition)
    // Recompute when the popover's own size changes (org/group selects add rows).
    const ro = popoverRef.current ? new ResizeObserver(reposition) : null
    if (ro && popoverRef.current) ro.observe(popoverRef.current)
    return () => {
      window.removeEventListener('resize', reposition)
      ro?.disconnect()
    }
  }, [open, anchorRef, orgId, target, mode, shares])

  // Explicit close actions only: Escape key, or clicking outside the popover (and not on the trigger).
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node
      if (popoverRef.current?.contains(t)) return
      if (triggerRef?.current?.contains(t)) return
      onClose()
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onDown)
    }
  }, [open, onClose, triggerRef])

  if (!open) return null

  return createPortal(
    <div
      ref={popoverRef}
      role="dialog"
      aria-label={`Share ${quizTitle}`}
      style={{
        position: 'absolute',
        top: pos?.top ?? -9999,
        left: pos?.left ?? -9999,
        width: POPOVER_WIDTH,
        animation: 'var(--animate-pop)',
      }}
      className="z-50 rounded-2xl border border-[color:var(--color-hairline)] bg-[color:var(--color-surface-2)] p-5 shadow-[var(--shadow-lift)]"
    >
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-bold font-display text-[color:var(--color-ink)] truncate pr-2">
          Share “{quizTitle}”
        </h2>
        <button
          onClick={onClose}
          aria-label="Close"
          className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-slate-500 hover:bg-brand-500/10 hover:text-brand-400 transition-colors text-2xl leading-none"
        >
          &times;
        </button>
      </div>

      <div className="flex flex-col gap-4">
        {/* mode toggle */}
        <div className="flex gap-2">
          {(['share', 'assign'] as const).map((m) => (
            <button key={m} onClick={() => { setTarget(ORG_WIDE); setMode(m) }}
              className={`px-3 py-1.5 text-sm rounded-lg font-medium capitalize ${
                mode === m ? 'bg-brand-600 text-white' : 'bg-[color:var(--color-surface-2)] text-slate-300'}`}>
              {m}
            </button>
          ))}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-200 mb-1">Organization</label>
          <select value={orgId} onChange={(e) => { setOrgId(e.target.value); setTarget(ORG_WIDE) }}
            className="w-full border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400">
            <option value="">Select organization…</option>
            {orgs?.content.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
          </select>
        </div>

        {orgId && (
          <div>
            <label className="block text-sm font-medium text-slate-200 mb-1">
              {mode === 'share' ? 'Target' : 'Assign to'}
            </label>
            <select value={target} onChange={(e) => setTarget(e.target.value)}
              className="w-full border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400">
              <option value={ORG_WIDE}>{mode === 'share' ? 'Entire organization' : 'A specific member'}</option>
              {groups?.map((g) => <option key={g.id} value={g.id}>Group: {g.name}</option>)}
            </select>
          </div>
        )}

        {/* assign-to-member picker */}
        {orgId && mode === 'assign' && target === ORG_WIDE && (
          <div>
            <label className="block text-sm font-medium text-slate-200 mb-1">Member</label>
            <select value={assigneeId} onChange={(e) => setAssigneeId(e.target.value)}
              className="w-full border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400">
              <option value="">Select member…</option>
              {members?.map((m) => <option key={m.userId} value={m.userId}>{m.displayName} ({m.email})</option>)}
            </select>
          </div>
        )}

        {/* permission (share only) */}
        {mode === 'share' && (
          <div>
            <label className="block text-sm font-medium text-slate-200 mb-1">Permission</label>
            <select value={permission} onChange={(e) => setPermission(e.target.value as SharePermission)}
              className="w-full border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400">
              <option value="VIEW">View & host</option>
              <option value="EDIT">Edit (collaborate)</option>
            </select>
          </div>
        )}

        <div className="flex justify-end">
          {mode === 'share' ? (
            <Button onClick={() => shareMutation.mutate()} loading={shareMutation.isPending} disabled={!canSubmit}>
              Share
            </Button>
          ) : (
            <Button onClick={() => assignMutation.mutate()} loading={assignMutation.isPending} disabled={!canSubmit}>
              Assign
            </Button>
          )}
        </div>
        {(shareMutation.isError || assignMutation.isError) && (
          <p className="text-sm text-danger">Action failed (already shared, or not permitted).</p>
        )}
        {assignMutation.isSuccess && mode === 'assign' && (
          <p className="text-sm text-green-600">Assigned ✓</p>
        )}

        {/* existing shares */}
        <div className="border-t border-slate-800 pt-3">
          <p className="text-xs font-semibold text-slate-400 mb-2">Current shares</p>
          {!shares ? <Spinner size="sm" /> : shares.length === 0 ? (
            <p className="text-xs text-slate-500">Not shared yet.</p>
          ) : (
            <ul className="flex flex-col gap-1">
              {shares.map((s) => (
                <li key={s.id} className="flex items-center justify-between text-sm">
                  <span className="text-slate-200">
                    {s.orgName}{s.groupName ? ` › ${s.groupName}` : ' (org-wide)'} · {s.permission}
                  </span>
                  <button onClick={() => unshareMutation.mutate(s.id)}
                    className="text-xs text-danger hover:underline">Revoke</button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>,
    document.body
  )
}
