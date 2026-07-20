import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { orgApi } from '../orgApi'
import Button from '@components/common/Button'
import Spinner from '@components/common/Spinner'

interface InviteLinkPanelProps {
  orgId: string
}

export default function InviteLinkPanel({ orgId }: InviteLinkPanelProps) {
  const qc = useQueryClient()
  const [copied, setCopied] = useState<'code' | 'link' | null>(null)

  const { data: invite, isLoading } = useQuery({
    queryKey: ['org-invite', orgId],
    queryFn: () => orgApi.getInvite(orgId).then((r) => r.data.data),
  })
  const invalidate = () => qc.invalidateQueries({ queryKey: ['org-invite', orgId] })

  const generate = useMutation({ mutationFn: () => orgApi.generateInvite(orgId), onSuccess: invalidate })
  const disable = useMutation({ mutationFn: () => orgApi.disableInvite(orgId), onSuccess: invalidate })

  const copy = (text: string, which: 'code' | 'link') => {
    navigator.clipboard?.writeText(text)
    setCopied(which)
    setTimeout(() => setCopied(null), 1500)
  }

  if (isLoading) return <Spinner />

  const active = !!invite?.code

  return (
    <div className="max-w-md">
      <h3 className="font-bold text-slate-100 mb-1">Invite by link, code, or QR</h3>
      <p className="text-sm text-slate-400 mb-4">
        Share this with anyone — they join after signing in. Regenerating replaces the old one.
      </p>

      {!active ? (
        <div className="bg-[color:var(--color-surface)] border border-slate-700 rounded-2xl p-6 text-center">
          <p className="text-sm text-slate-400 mb-3">Invites are currently off for this organization.</p>
          <Button onClick={() => generate.mutate()} loading={generate.isPending}>
            Generate invite
          </Button>
        </div>
      ) : (
        <div className="bg-[color:var(--color-surface)] border border-slate-700 rounded-2xl p-5 flex flex-col gap-4">
          {/* Code */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Invite code</label>
            <div className="flex items-center gap-2">
              <span className="font-mono text-2xl font-black tracking-widest text-brand-300">{invite!.code}</span>
              <button onClick={() => copy(invite!.code!, 'code')}
                className="text-xs text-brand-400 hover:underline">
                {copied === 'code' ? 'Copied!' : 'Copy'}
              </button>
            </div>
          </div>

          {/* Link */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Invite link</label>
            <div className="flex items-center gap-2">
              <input readOnly value={invite!.joinUrl ?? ''}
                className="flex-1 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-slate-300 bg-[color:var(--color-surface-2)]" />
              <button onClick={() => copy(invite!.joinUrl!, 'link')}
                className="text-xs text-brand-400 hover:underline shrink-0">
                {copied === 'link' ? 'Copied!' : 'Copy'}
              </button>
            </div>
          </div>

          {/* QR */}
          {invite!.qrCode && (
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">QR code</label>
              <img src={invite!.qrCode} alt="Invite QR code" className="w-40 h-40 border border-slate-700 rounded-xl" />
            </div>
          )}

          <div className="flex gap-2 pt-1">
            <Button size="sm" variant="ghost" onClick={() => generate.mutate()} loading={generate.isPending}>
              Regenerate
            </Button>
            <Button size="sm" variant="danger" onClick={() => disable.mutate()} loading={disable.isPending}>
              Disable
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
