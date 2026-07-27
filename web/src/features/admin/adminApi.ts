import { apiClient } from '@services/api/axiosClient'
import { ENDPOINTS } from '@services/api/endpoints'
import type { ApiResponse, PagedResponse } from '@apptypes/api.types'
import type { UserProfile } from '@apptypes/user.types'

export interface SystemMetrics {
  totalUsers: number
  totalQuizzes: number
  totalGamesPlayed: number
  activeGameSessions: number
  totalOrganizations: number
}

export const adminApi = {
  listUsers: (page = 0, size = 20) =>
    apiClient.get<ApiResponse<PagedResponse<UserProfile>>>(ENDPOINTS.admin.users, { params: { page, size } }),

  enableUser: (id: string) =>
    apiClient.patch<ApiResponse<UserProfile>>(ENDPOINTS.admin.enableUser(id)),

  disableUser: (id: string) =>
    apiClient.patch<ApiResponse<UserProfile>>(ENDPOINTS.admin.disableUser(id)),

  deleteQuiz: (id: string, reason: string) =>
    apiClient.delete(ENDPOINTS.admin.deleteQuiz(id), { data: { quizId: id, reason } }),

  getMetrics: () =>
    apiClient.get<ApiResponse<SystemMetrics>>(ENDPOINTS.admin.metrics),
}
