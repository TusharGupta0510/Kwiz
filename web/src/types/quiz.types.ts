export type QuestionType = 'MCQ' | 'MSQ' | 'TRUE_FALSE' | 'TEXT_ANSWER'

export interface AnswerOption {
  id: string
  text: string
  correct: boolean
  position: number
}

export interface Question {
  id?: string
  text: string
  type: QuestionType
  mediaUrl?: string
  timeLimitSeconds: number
  position: number
  options: AnswerOption[]
  /** TEXT_ANSWER-only; undefined/ignored for option-based types. */
  placeholderText?: string
  characterLimit?: number
}

export interface Quiz {
  id?: string
  title: string
  description?: string
  isPublic: boolean
  showAnswerCorrectness: boolean
  coverImageUrl?: string
  questions: Question[]
  questionCount: number
  ownerId?: string
  ownerDisplayName?: string
  createdAt?: string
  updatedAt?: string
}
