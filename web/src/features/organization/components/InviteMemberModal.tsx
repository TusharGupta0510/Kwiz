import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import Modal from '@components/common/Modal'
import Button from '@components/common/Button'
import { orgApi, type OrgRole } from '../orgApi'

const schema = z.object({
  email: z.string().email('Invalid email'),
  role: z.enum(['MEMBER', 'ADMIN'] as const),
})
type FormData = z.infer<typeof schema>

interface InviteMemberModalProps {
  orgId: string
  open: boolean
  onClose: () => void
}

export default function InviteMemberModal({ orgId, open, onClose }: InviteMemberModalProps) {
  const qc = useQueryClient()
  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { role: 'MEMBER' },
  })

  const mutation = useMutation({
    mutationFn: (data: FormData) => orgApi.invite(orgId, data.email, data.role as OrgRole),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['org-members', orgId] })
      reset()
      onClose()
    },
  })

  return (
    <Modal open={open} onClose={onClose} title="Invite Member">
      <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="flex flex-col gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-200 mb-1">Email</label>
          <input
            type="email"
            className="w-full border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
            {...register('email')}
          />
          {errors.email && <p className="text-xs text-danger mt-1">{errors.email.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-200 mb-1">Role</label>
          <select
            className="w-full border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
            {...register('role')}
          >
            <option value="MEMBER">Member</option>
            <option value="ADMIN">Admin</option>
          </select>
        </div>
        {mutation.isError && <p className="text-sm text-danger">Failed to invite member</p>}
        <div className="flex gap-2 justify-end">
          <Button variant="ghost" type="button" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={mutation.isPending}>Send Invite</Button>
        </div>
      </form>
    </Modal>
  )
}
