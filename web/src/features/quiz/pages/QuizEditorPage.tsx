import { useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { quizApi } from '../quizApi'
import { useQuizEditorStore } from '../quizSlice'
import QuestionList from '../components/QuestionList'
import QuestionFormMCQ from '../components/QuestionFormMCQ'
import QuestionFormMSQ from '../components/QuestionFormMSQ'
import QuestionFormTrueFalse from '../components/QuestionFormTrueFalse'
import QuestionFormTextAnswer from '../components/QuestionFormTextAnswer'
import Button from '@components/common/Button'
import Spinner from '@components/common/Spinner'
import type { Quiz } from '@apptypes/quiz.types'

export default function QuizEditorPage() {
  const { id } = useParams<{ id?: string }>()
  const navigate = useNavigate()
  const { quiz, activeQuestionIndex, isDirty, setQuiz, updateQuestion, reset } = useQuizEditorStore()

  // Load existing quiz. Never auto-refetch while editing — a background refetch
  // (window focus / remount / cache expiry) would call setQuiz(loadedQuiz) and
  // silently overwrite unsaved edits + clear the dirty flag.
  const { isLoading, data: loadedQuiz } = useQuery({
    queryKey: ['quiz', id],
    queryFn: () => quizApi.getById(id!).then((r) => r.data.data),
    enabled: !!id,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    staleTime: Infinity,
  })

  // Seed the editor store from the loaded quiz exactly once (until id changes).
  const seededId = useRef<string | null>(null)
  useEffect(() => {
    if (loadedQuiz && seededId.current !== id) {
      seededId.current = id ?? null
      setQuiz(loadedQuiz)
    }
  }, [loadedQuiz, id]) // eslint-disable-line react-hooks/exhaustive-deps

  // Init blank quiz for new
  useEffect(() => {
    if (!id) {
      setQuiz({
        title: 'Untitled Quiz',
        description: '',
        isPublic: false,
        showAnswerCorrectness: false,
        questions: [],
        questionCount: 0,
      })
    }
    return () => reset()
  }, [id]) // eslint-disable-line react-hooks/exhaustive-deps

  const saveMutation = useMutation({
    mutationFn: (data: Quiz) => id ? quizApi.update(id, data) : quizApi.create(data),
    onSuccess: (res) => {
      setQuiz(res.data.data)
      if (!id) navigate(`/quizzes/${res.data.data.id}/edit`, { replace: true })
    },
  })

  if (isLoading) return <Spinner fullScreen />
  if (!quiz) return null

  const activeQuestion = activeQuestionIndex !== null ? quiz.questions[activeQuestionIndex] : null

  return (
    <div className="flex h-[calc(100vh-3.5rem)] overflow-hidden">
      {/* Sidebar — question list */}
      <div className="w-64 shrink-0 border-r border-slate-700 bg-[color:var(--color-surface)] flex flex-col">
        {/* Quiz title */}
        <div className="p-3 border-b border-slate-700">
          <input
            className="w-full text-sm font-bold focus:outline-none border-b border-transparent focus:border-brand-400 py-1"
            value={quiz.title}
            onChange={(e) => setQuiz({ ...quiz, title: e.target.value }, true)}
          />
          <textarea
            className="w-full mt-2 text-xs text-slate-300 resize-none focus:outline-none border border-slate-700 rounded-md px-2 py-1 focus:border-brand-400"
            rows={2}
            placeholder="Add a description…"
            value={quiz.description ?? ''}
            onChange={(e) => setQuiz({ ...quiz, description: e.target.value }, true)}
          />
          <label className="flex items-center gap-2 mt-2 text-xs text-slate-400 cursor-pointer">
            <input
              type="checkbox"
              checked={quiz.isPublic}
              onChange={(e) => setQuiz({ ...quiz, isPublic: e.target.checked }, true)}
              className="rounded accent-brand-600"
            />
            Public quiz
          </label>
          <label className="flex items-center gap-2 mt-2 text-xs text-slate-400 cursor-pointer">
            <input
              type="checkbox"
              checked={quiz.showAnswerCorrectness}
              onChange={(e) => setQuiz({ ...quiz, showAnswerCorrectness: e.target.checked }, true)}
              className="rounded accent-brand-600"
            />
            Show answer correctness to players
          </label>
        </div>
        <QuestionList />
      </div>

      {/* Main — question editor */}
      <div className="flex-1 overflow-y-auto bg-[color:var(--color-surface-2)]">
        {activeQuestion ? (
          <div className="max-w-lg mx-auto p-6">
            {/* Type toggle */}
            <div className="flex gap-2 mb-4">
              {([
                ['MCQ', 'Multiple Choice'],
                ['MSQ', 'Multiple Select'],
                ['TRUE_FALSE', 'True / False'],
                ['TEXT_ANSWER', 'Text Answer'],
              ] as const).map(([type, label]) => (
                <button
                  key={type}
                  onClick={() => updateQuestion(activeQuestionIndex!, {
                    ...activeQuestion,
                    type,
                    // TEXT_ANSWER has no options — clear them (the backend rejects a
                    // TEXT_ANSWER question carrying stale options). Switching back to
                    // an option-based type from an empty list seeds blank options so
                    // the form isn't left with zero, which those types require.
                    options: type === 'TEXT_ANSWER'
                      ? []
                      : activeQuestion.options.length > 0
                        ? activeQuestion.options
                        : [0, 1, 2, 3].map((position) => (
                            { id: undefined as unknown as string, text: '', correct: false, position }
                          )),
                  })}
                  className={`px-3 py-1.5 text-sm rounded-lg font-medium transition-colors ${
                    activeQuestion.type === type
                      ? 'bg-brand-600 text-white'
                      : 'bg-[color:var(--color-surface)] text-slate-300 border border-slate-700 hover:bg-[color:var(--color-surface-2)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {activeQuestion.type === 'TRUE_FALSE' ? (
              <QuestionFormTrueFalse
                question={activeQuestion}
                onChange={(q) => updateQuestion(activeQuestionIndex!, q)}
              />
            ) : activeQuestion.type === 'MSQ' ? (
              <QuestionFormMSQ
                question={activeQuestion}
                onChange={(q) => updateQuestion(activeQuestionIndex!, q)}
              />
            ) : activeQuestion.type === 'TEXT_ANSWER' ? (
              <QuestionFormTextAnswer
                question={activeQuestion}
                onChange={(q) => updateQuestion(activeQuestionIndex!, q)}
              />
            ) : (
              <QuestionFormMCQ
                question={activeQuestion}
                onChange={(q) => updateQuestion(activeQuestionIndex!, q)}
              />
            )}
          </div>
        ) : (
          <div className="flex items-center justify-center h-full text-slate-500">
            <div className="text-center">
              <p className="text-4xl mb-3">✏️</p>
              <p className="font-semibold text-slate-400">Select a question to edit</p>
              <p className="text-sm mt-1">or add a new one from the sidebar</p>
            </div>
          </div>
        )}
      </div>

      {/* Save bar */}
      <div className="fixed bottom-0 right-0 left-64 bg-[color:var(--color-surface)] border-t border-slate-700 px-6 py-3 flex items-center justify-between z-30">
        <span className="text-sm text-slate-500">{isDirty ? 'Unsaved changes' : 'All changes saved'}</span>
        <div className="flex gap-2">
          <Button variant="ghost" onClick={() => navigate('/quizzes')}>Back to Quizzes</Button>
          <Button
            loading={saveMutation.isPending}
            onClick={() => saveMutation.mutate(quiz)}
            disabled={!isDirty}
          >
            Save Quiz
          </Button>
        </div>
      </div>
    </div>
  )
}
