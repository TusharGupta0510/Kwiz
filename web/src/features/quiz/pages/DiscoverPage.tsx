import { useQuery } from '@tanstack/react-query'
import { quizApi } from '../quizApi'
import { orgApi } from '@features/organization/orgApi'
import PublicQuizCard from '../components/PublicQuizCard'
import Spinner from '@components/common/Spinner'
import PageWrapper from '@components/layout/PageWrapper'
import type { Quiz } from '@apptypes/quiz.types'

function QuizGrid({ quizzes }: { quizzes: Quiz[] }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {quizzes.map((q) => <PublicQuizCard key={q.id} quiz={q} />)}
    </div>
  )
}

export default function DiscoverPage() {
  const publicQuizzes = useQuery({
    queryKey: ['quizzes', 'public'],
    queryFn: () => quizApi.listPublic(0, 50).then((r) => r.data.data),
  })
  const assigned = useQuery({
    queryKey: ['quizzes', 'assigned'],
    queryFn: () => orgApi.assignedToMe().then((r) => r.data.data),
  })
  const orgShared = useQuery({
    queryKey: ['quizzes', 'shared-org'],
    queryFn: () => orgApi.orgShared().then((r) => r.data.data),
  })
  const groupShared = useQuery({
    queryKey: ['quizzes', 'shared-group'],
    queryFn: () => orgApi.groupShared().then((r) => r.data.data),
  })

  // Merge org-wide + group shares into a single "shared with me" bucket (dedup by id).
  const sharedWithMe = (() => {
    const byId = new Map<string, Quiz>()
    ;(orgShared.data ?? []).forEach((q) => q.id && byId.set(q.id, q))
    ;(groupShared.data ?? []).forEach((q) => q.id && byId.set(q.id, q))
    return [...byId.values()]
  })()

  return (
    <PageWrapper title="Discover">
      {/* Assigned to me */}
      {(assigned.data?.length ?? 0) > 0 && (
        <section className="mb-8">
          <h2 className="text-lg font-bold text-slate-100 mb-1">Assigned to me</h2>
          <p className="text-slate-400 text-sm mb-4">Quizzes assigned to you or your groups</p>
          <QuizGrid quizzes={assigned.data!} />
        </section>
      )}

      {/* Shared with me */}
      {sharedWithMe.length > 0 && (
        <section className="mb-8">
          <h2 className="text-lg font-bold text-slate-100 mb-1">Shared with me</h2>
          <p className="text-slate-400 text-sm mb-4">From your organizations and groups</p>
          <QuizGrid quizzes={sharedWithMe} />
        </section>
      )}

      {/* Public catalog */}
      <section>
        <h2 className="text-lg font-bold text-slate-100 mb-1">Public quizzes</h2>
        <p className="text-slate-400 text-sm mb-4">
          {publicQuizzes.data?.totalElements ?? 0} public quizzes — host any to start a game
        </p>

        {publicQuizzes.isLoading && <Spinner />}
        {!publicQuizzes.isLoading && publicQuizzes.data?.content.length === 0 && (
          <div className="text-center py-12 text-slate-500">
            <p className="text-4xl mb-4">🌐</p>
            <p className="font-semibold text-slate-300">No public quizzes yet</p>
            <p className="text-sm mt-1">Mark a quiz as “Public” in the editor to share it here</p>
          </div>
        )}
        <QuizGrid quizzes={publicQuizzes.data?.content ?? []} />
      </section>
    </PageWrapper>
  )
}
