import type { QuestionType } from './quiz.types'

export type GameState = 'LOBBY' | 'QUESTION' | 'ANSWER_REVEAL' | 'LEADERBOARD' | 'FINISHED'

export interface GameSession {
  sessionId: string
  pin: string
  qrCode: string
  joinUrl: string
  state: GameState
  playerCount: number
}

export interface LeaderboardEntry {
  rank: number
  playerId: string
  nickname: string
  score: number
}

export interface OptionBroadcast {
  id: string
  text: string
  position: number
}

export interface QuestionBroadcast {
  questionIndex: number
  totalQuestions: number
  questionId: string
  text: string
  type: QuestionType
  mediaUrl?: string
  timeLimitSeconds: number
  options: OptionBroadcast[]
  /** TEXT_ANSWER-only; undefined for option-based types. */
  placeholderText?: string
  characterLimit?: number
}

export interface AnswerResult {
  revealed: boolean
  correct: boolean
  pointsAwarded: number
  totalScore: number
  rank: number
}

export interface LobbyPlayer {
  rank: number
  playerId: string
  nickname: string
  score: number
}
