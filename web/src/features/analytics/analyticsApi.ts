import { apiClient } from '@services/api/axiosClient'
import { ENDPOINTS } from '@services/api/endpoints'
import type { ApiResponse, PagedResponse } from '@apptypes/api.types'

export interface PodiumEntry {
  rank: number
  playerId: string
  nickname: string
  totalScore: number
  questionsAnswered: number
}

export interface OptionStat {
  text: string
  correct: boolean
  pickCount: number
}

export interface QuestionStat {
  questionIndex: number
  questionText: string
  totalAnswers: number
  correctAnswers: number
  incorrectAnswers: number
  accuracyPercent: number
  options: OptionStat[]
}

export interface GameSummary {
  id: string
  sessionId: string
  quizId: string
  quizTitle: string
  playerCount: number
  playedAt: string
  podium: PodiumEntry[]
  questions: QuestionStat[]
}

export const analyticsApi = {
  listMy: (page = 0, size = 20) =>
    apiClient.get<ApiResponse<PagedResponse<GameSummary>>>(ENDPOINTS.analytics.my, { params: { page, size } }),

  getById: (id: string) =>
    apiClient.get<ApiResponse<GameSummary>>(ENDPOINTS.analytics.byId(id)),

  exportExcel: (id: string) =>
    apiClient.get(ENDPOINTS.analytics.export(id), { responseType: 'blob' }),
}
