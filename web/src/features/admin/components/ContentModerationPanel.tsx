import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { quizApi } from '@features/quiz/quizApi'
import { adminApi } from '../adminApi'
import Button from '@components/common/Button'
import Modal from '@components/common/Modal'
import Spinner from '@components/common/Spinner'

export default function ContentModerationPanel() {
  const qc = useQueryClient()
  const [targetId, setTargetId] = useState<string | null>(null)
  const [reason, setReason] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['quiz', 'public'],
    queryFn: () => quizApi.listPublic(0, 50).then((r) => r.data.data),
  })

  const deleteMutation = useMutation({
    mutationFn: () => adminApi.deleteQuiz(targetId!, reason),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['quiz', 'public'] })
      setTargetId(null)
      setReason('')
    },
  })

  if (isLoading) return <Spinner />

  return (
    <>
      <div className="bg-[color:var(--color-surface)] rounded-2xl border border-slate-700 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800">
          <h3 className="font-bold text-slate-100">Public Quizzes ({data?.totalElements ?? 0})</h3>
        </div>
        <div className="divide-y divide-gray-100">
          {data?.content.map((quiz) => (
            <div key={quiz.id} className="flex items-center justify-between px-5 py-3">
              <div>
                <p className="font-medium text-slate-100 text-sm">{quiz.title}</p>
                <p className="text-xs text-slate-500">{quiz.ownerDisplayName} · {quiz.questionCount} questions</p>
              </div>
              <Button size="sm" variant="danger" onClick={() => setTargetId(quiz.id!)}>
                Remove
              </Button>
            </div>
          ))}
        </div>
      </div>

      <Modal open={!!targetId} onClose={() => setTargetId(null)} title="Remove Quiz" size="sm">
        <div className="flex flex-col gap-4">
          <p className="text-sm text-slate-300">Provide a reason for removing this quiz.</p>
          <textarea
            className="w-full border border-slate-700 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-red-400"
            rows={3}
            placeholder="Reason (e.g. inappropriate content)"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
          <div className="flex gap-2 justify-end">
            <Button variant="ghost" onClick={() => setTargetId(null)}>Cancel</Button>
            <Button variant="danger" loading={deleteMutation.isPending} onClick={() => deleteMutation.mutate()} disabled={!reason.trim()}>
              Remove Quiz
            </Button>
          </div>
        </div>
      </Modal>
    </>
  )
}
