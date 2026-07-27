import { create } from 'zustand'
import type { Quiz, Question } from '@apptypes/quiz.types'

interface QuizEditorStore {
  quiz: Quiz | null
  activeQuestionIndex: number | null
  isDirty: boolean
  setQuiz: (quiz: Quiz, dirty?: boolean) => void
  setActiveQuestion: (index: number | null) => void
  addQuestion: () => void
  updateQuestion: (index: number, question: Question) => void
  removeQuestion: (index: number) => void
  reorderQuestion: (from: number, to: number) => void
  markDirty: () => void
  reset: () => void
}

const blankQuestion = (position: number): Question => ({
  text: '',
  type: 'MCQ',
  timeLimitSeconds: 30,
  position,
  options: [
    { id: undefined as unknown as string, text: '', correct: false, position: 0 },
    { id: undefined as unknown as string, text: '', correct: false, position: 1 },
    { id: undefined as unknown as string, text: '', correct: false, position: 2 },
    { id: undefined as unknown as string, text: '', correct: false, position: 3 },
  ],
})

export const useQuizEditorStore = create<QuizEditorStore>((set, get) => ({
  quiz: null,
  activeQuestionIndex: null,
  isDirty: false,

  setQuiz: (quiz, dirty = false) => set({ quiz, isDirty: dirty }),

  setActiveQuestion: (index) => set({ activeQuestionIndex: index }),

  addQuestion: () => {
    const { quiz } = get()
    if (!quiz) return
    const newQ = blankQuestion(quiz.questions.length)
    set({
      quiz: { ...quiz, questions: [...quiz.questions, newQ] },
      activeQuestionIndex: quiz.questions.length,
      isDirty: true,
    })
  },

  updateQuestion: (index, question) => {
    const { quiz } = get()
    if (!quiz) return
    const questions = [...quiz.questions]
    questions[index] = question
    set({ quiz: { ...quiz, questions }, isDirty: true })
  },

  removeQuestion: (index) => {
    const { quiz } = get()
    if (!quiz) return
    const questions = quiz.questions.filter((_, i) => i !== index)
      .map((q, i) => ({ ...q, position: i }))
    set({ quiz: { ...quiz, questions }, activeQuestionIndex: null, isDirty: true })
  },

  reorderQuestion: (from, to) => {
    const { quiz } = get()
    if (!quiz) return
    const questions = [...quiz.questions]
    const [moved] = questions.splice(from, 1)
    questions.splice(to, 0, moved)
    set({ quiz: { ...quiz, questions: questions.map((q, i) => ({ ...q, position: i })) }, isDirty: true })
  },

  markDirty: () => set({ isDirty: true }),
  reset: () => set({ quiz: null, activeQuestionIndex: null, isDirty: false }),
}))
