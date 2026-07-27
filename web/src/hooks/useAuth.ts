import { useAuthStore } from '@app/store'
import { apiClient } from '@services/api/axiosClient'
import { ENDPOINTS } from '@services/api/endpoints'
import type { AuthResponse } from '@apptypes/user.types'
import type { ApiResponse } from '@apptypes/api.types'

export function useAuth() {
  const { isAuthenticated, role, displayName, setAuth, clearAuth } = useAuthStore()

  const login = async (email: string, password: string) => {
    const { data } = await apiClient.post<ApiResponse<AuthResponse>>(
      ENDPOINTS.auth.login,
      { email, password }
    )
    localStorage.setItem('token', data.data.accessToken)
    setAuth(data.data)
  }

  const register = async (email: string, password: string, displayName: string) => {
    const { data } = await apiClient.post<ApiResponse<AuthResponse>>(
      ENDPOINTS.auth.register,
      { email, password, displayName }
    )
    localStorage.setItem('token', data.data.accessToken)
    setAuth(data.data)
  }

  const logout = () => {
    localStorage.removeItem('token')
    clearAuth()
  }

  return { isAuthenticated, role, displayName, login, register, logout }
}
