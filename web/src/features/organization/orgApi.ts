import { apiClient } from '@services/api/axiosClient'
import { ENDPOINTS } from '@services/api/endpoints'
import type { ApiResponse, PagedResponse } from '@apptypes/api.types'
import type { Quiz } from '@apptypes/quiz.types'

// Per-organization membership role (distinct from the platform Role).
export type OrgRole = 'OWNER' | 'ADMIN' | 'MEMBER'
export type SharePermission = 'VIEW' | 'EDIT'

export interface OrgDto {
  id: string
  name: string
  description?: string
  ownerId: string
  ownerDisplayName: string
  memberCount: number
  createdAt: string
}

export interface MemberDto {
  userId: string
  email: string
  displayName: string
  avatarUrl?: string | null
  role: OrgRole
}

export interface GroupDto {
  id: string
  orgId: string
  name: string
  description?: string
  memberCount: number
  createdAt: string
}

export interface QuizShareDto {
  id: string
  quizId: string
  quizTitle: string
  orgId: string
  orgName: string
  groupId?: string
  groupName?: string
  permission: SharePermission
}

export interface QuizPerformance {
  quizId: string
  quizTitle: string
  gamesPlayed: number
  totalParticipants: number
  averageScore: number
  averageAccuracyPercent: number
}

export interface OrgReport {
  scopeId: string
  scopeName: string
  quizCount: number
  gamesPlayed: number
  totalParticipants: number
  averageScore: number
  quizzes: QuizPerformance[]
}

export interface InviteInfo {
  code: string | null
  joinUrl: string | null
  qrCode: string | null
}

export const orgApi = {
  listMy: (page = 0, size = 20) =>
    apiClient.get<ApiResponse<PagedResponse<OrgDto>>>(ENDPOINTS.organization.my, { params: { page, size } }),

  getById: (id: string) =>
    apiClient.get<ApiResponse<OrgDto>>(ENDPOINTS.organization.byId(id)),

  create: (name: string, description?: string) =>
    apiClient.post<ApiResponse<OrgDto>>(ENDPOINTS.organization.create, { name, description }),

  getMembers: (id: string) =>
    apiClient.get<ApiResponse<MemberDto[]>>(ENDPOINTS.organization.members(id)),

  invite: (orgId: string, email: string, role: OrgRole) =>
    apiClient.post<ApiResponse<MemberDto>>(ENDPOINTS.organization.members(orgId), { email, role }),

  removeMember: (orgId: string, userId: string) =>
    apiClient.delete(ENDPOINTS.organization.removeMember(orgId, userId)),

  updateRole: (orgId: string, userId: string, role: OrgRole) =>
    apiClient.patch<ApiResponse<MemberDto>>(ENDPOINTS.organization.memberRole(orgId, userId), null, { params: { role } }),

  // ── Groups ──
  listGroups: (orgId: string) =>
    apiClient.get<ApiResponse<GroupDto[]>>(ENDPOINTS.organization.groups(orgId)),
  createGroup: (orgId: string, name: string, description?: string) =>
    apiClient.post<ApiResponse<GroupDto>>(ENDPOINTS.organization.groups(orgId), { name, description }),
  renameGroup: (groupId: string, name: string, description?: string) =>
    apiClient.put<ApiResponse<GroupDto>>(ENDPOINTS.organization.group(groupId), { name, description }),
  deleteGroup: (groupId: string) =>
    apiClient.delete(ENDPOINTS.organization.group(groupId)),
  getGroupMembers: (groupId: string) =>
    apiClient.get<ApiResponse<MemberDto[]>>(ENDPOINTS.organization.groupMembers(groupId)),
  addGroupMember: (groupId: string, userId: string) =>
    apiClient.post<ApiResponse<MemberDto>>(ENDPOINTS.organization.groupMembers(groupId), { userId }),
  removeGroupMember: (groupId: string, userId: string) =>
    apiClient.delete(ENDPOINTS.organization.groupMember(groupId, userId)),

  // ── Sharing / assignment (quiz-scoped) ──
  getShares: (quizId: string) =>
    apiClient.get<ApiResponse<QuizShareDto[]>>(ENDPOINTS.quiz.shares(quizId)),
  shareQuiz: (quizId: string, orgId: string, groupId: string | null, permission: SharePermission) =>
    apiClient.post<ApiResponse<QuizShareDto>>(ENDPOINTS.quiz.share(quizId), { orgId, groupId, permission }),
  unshare: (shareId: string) =>
    apiClient.delete(ENDPOINTS.quiz.unshare(shareId)),
  assignQuiz: (quizId: string, orgId: string, target: { groupId?: string; assigneeId?: string }) =>
    apiClient.post(ENDPOINTS.quiz.assign(quizId), { orgId, ...target }),

  // Quizzes accessible to me by channel
  orgShared: () => apiClient.get<ApiResponse<Quiz[]>>(ENDPOINTS.quiz.sharedOrg),
  groupShared: () => apiClient.get<ApiResponse<Quiz[]>>(ENDPOINTS.quiz.sharedGroup),
  assignedToMe: () => apiClient.get<ApiResponse<Quiz[]>>(ENDPOINTS.quiz.assigned),

  // ── Reports ──
  orgReport: (orgId: string) =>
    apiClient.get<ApiResponse<OrgReport>>(ENDPOINTS.analytics.org(orgId)),
  groupReport: (groupId: string) =>
    apiClient.get<ApiResponse<OrgReport>>(ENDPOINTS.analytics.group(groupId)),

  // ── Invite code (link / code / QR) ──
  getInvite: (orgId: string) =>
    apiClient.get<ApiResponse<InviteInfo>>(ENDPOINTS.organization.invite(orgId)),
  generateInvite: (orgId: string) =>
    apiClient.post<ApiResponse<InviteInfo>>(ENDPOINTS.organization.invite(orgId)),
  disableInvite: (orgId: string) =>
    apiClient.delete(ENDPOINTS.organization.invite(orgId)),
  joinByCode: (code: string) =>
    apiClient.post<ApiResponse<OrgDto>>(ENDPOINTS.organization.joinByCode, null, { params: { code } }),
}
