import { apiClient } from '@services/api/axiosClient'
import { ENDPOINTS } from '@services/api/endpoints'
import type { ApiResponse } from '@apptypes/api.types'
import type { UserProfile } from '@apptypes/user.types'

export const userApi = {
  me: () =>
    apiClient.get<ApiResponse<UserProfile>>(ENDPOINTS.user.me),

  updateDisplayName: (displayName: string) =>
    apiClient.patch<ApiResponse<UserProfile>>(ENDPOINTS.user.displayName, null, { params: { displayName } }),

  changePassword: (currentPassword: string, newPassword: string) =>
    apiClient.patch<ApiResponse<void>>(ENDPOINTS.user.password, { currentPassword, newPassword }),

  // avatarUrl = preset path (/avatars/av-N.svg) or uploaded media URL; '' clears it.
  updateAvatar: (avatarUrl: string) =>
    apiClient.patch<ApiResponse<UserProfile>>(ENDPOINTS.user.avatar, null, { params: { avatarUrl } }),
}
