import { apiClient } from '@services/api/axiosClient'
import { ENDPOINTS } from '@services/api/endpoints'
import type { ApiResponse, PagedResponse } from '@apptypes/api.types'
import type { Role, UserProfile } from '@apptypes/user.types'
import type { Quiz } from '@apptypes/quiz.types'
import type { OrgDto, GroupDto, MemberDto, QuizShareDto } from '@features/organization/orgApi'

export interface SystemMetrics {
  totalUsers: number
  totalQuizzes: number
  totalGamesPlayed: number
  activeGameSessions: number
  totalOrganizations: number
}

export interface AdminGameDto {
  id: string
  sessionId: string
  quizId: string
  quizTitle: string
  hostId: string
  hostDisplayName: string
  playerCount: number
  playedAt: string
}

export interface AdminUserDetail {
  profile: UserProfile
  organizations: OrgDto[]
  groups: GroupDto[]
  quizzesCreated: Quiz[]
  gamesHosted: AdminGameDto[]
  gamesPlayed: AdminGameDto[]
}

export interface AdminOrgDetail {
  organization: OrgDto
  members: MemberDto[]
  groups: GroupDto[]
  quizCount: number
  gamesPlayed: number
}

export interface AdminGroupDetail {
  group: GroupDto
  organization: OrgDto
  members: MemberDto[]
  assignedQuizzes: Quiz[]
  gamesPlayed: number
}

export interface AdminQuizAssignment {
  id: string
  orgId: string
  orgName: string
  groupId?: string
  groupName?: string
  assigneeId?: string
  assigneeName?: string
}

export interface AdminQuizDetail {
  quiz: Quiz
  playCount: number
  recentGames: AdminGameDto[]
  orgShares: QuizShareDto[]
  assignments: AdminQuizAssignment[]
}

export const adminApi = {
  listUsers: (page = 0, size = 20, search?: string, role?: Role, enabled?: boolean) =>
    apiClient.get<ApiResponse<PagedResponse<UserProfile>>>(ENDPOINTS.admin.users, {
      params: { page, size, search, role, enabled },
    }),

  enableUser: (id: string) =>
    apiClient.patch<ApiResponse<UserProfile>>(ENDPOINTS.admin.enableUser(id)),

  disableUser: (id: string) =>
    apiClient.patch<ApiResponse<UserProfile>>(ENDPOINTS.admin.disableUser(id)),

  deleteQuiz: (id: string, reason: string) =>
    apiClient.delete(ENDPOINTS.admin.deleteQuiz(id), { data: { quizId: id, reason } }),

  getMetrics: () =>
    apiClient.get<ApiResponse<SystemMetrics>>(ENDPOINTS.admin.metrics),

  listGames: (page = 0, size = 20, search?: string) =>
    apiClient.get<ApiResponse<PagedResponse<AdminGameDto>>>(ENDPOINTS.admin.games, {
      params: { page, size, search },
    }),

  listOrganizations: (page = 0, size = 20, search?: string) =>
    apiClient.get<ApiResponse<PagedResponse<OrgDto>>>(ENDPOINTS.admin.organizations, {
      params: { page, size, search },
    }),

  listQuizzes: (page = 0, size = 20, search?: string) =>
    apiClient.get<ApiResponse<PagedResponse<Quiz>>>(ENDPOINTS.admin.quizzes, {
      params: { page, size, search },
    }),

  getUserDetail: (id: string) =>
    apiClient.get<ApiResponse<AdminUserDetail>>(ENDPOINTS.admin.userDetail(id)),

  getOrganizationDetail: (id: string) =>
    apiClient.get<ApiResponse<AdminOrgDetail>>(ENDPOINTS.admin.orgDetail(id)),

  getGroupDetail: (id: string) =>
    apiClient.get<ApiResponse<AdminGroupDetail>>(ENDPOINTS.admin.groupDetail(id)),

  getQuizDetail: (id: string) =>
    apiClient.get<ApiResponse<AdminQuizDetail>>(ENDPOINTS.admin.quizDetail(id)),
}
