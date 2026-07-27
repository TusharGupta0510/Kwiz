import { apiClient } from '@services/api/axiosClient'
import { ENDPOINTS } from '@services/api/endpoints'
import type { ApiResponse, PagedResponse } from '@apptypes/api.types'
import type { Quiz } from '@apptypes/quiz.types'

export const quizApi = {
  listMy: (page = 0, size = 20) =>
    apiClient.get<ApiResponse<PagedResponse<Quiz>>>(ENDPOINTS.quiz.my, { params: { page, size } }),

  listPublic: (page = 0, size = 20) =>
    apiClient.get<ApiResponse<PagedResponse<Quiz>>>(ENDPOINTS.quiz.public, { params: { page, size } }),

  getById: (id: string) =>
    apiClient.get<ApiResponse<Quiz>>(ENDPOINTS.quiz.byId(id)),

  create: (quiz: Quiz) =>
    apiClient.post<ApiResponse<Quiz>>(ENDPOINTS.quiz.create, quiz),

  update: (id: string, quiz: Quiz) =>
    apiClient.put<ApiResponse<Quiz>>(ENDPOINTS.quiz.update(id), quiz),

  delete: (id: string) =>
    apiClient.delete(ENDPOINTS.quiz.delete(id)),

  uploadMedia: (file: File) => {
    const form = new FormData()
    form.append('file', file)
    return apiClient.post<ApiResponse<{ url: string }>>(ENDPOINTS.media.upload, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },

  startGame: (quizId: string) =>
    apiClient.post<ApiResponse<{ sessionId: string; pin: string; qrCode: string; joinUrl: string; state: string; playerCount: number }>>(
      `${ENDPOINTS.game.create}?quizId=${quizId}`
    ),
}
