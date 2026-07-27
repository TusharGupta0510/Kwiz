import { apiClient } from '@services/api/axiosClient'
import { ENDPOINTS } from '@services/api/endpoints'
import type { ApiResponse } from '@apptypes/api.types'
import type { AuthResponse } from '@apptypes/user.types'

export const authApi = {
  login: (email: string, password: string) =>
    apiClient.post<ApiResponse<AuthResponse>>(ENDPOINTS.auth.login, { email, password }),

  register: (email: string, password: string, displayName: string) =>
    apiClient.post<ApiResponse<AuthResponse>>(ENDPOINTS.auth.register, { email, password, displayName }),
}
