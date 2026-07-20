import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Role, AuthResponse } from '@types/user.types'

interface AuthState {
  token: string | null
  userId: string | null
  displayName: string | null
  email: string | null
  role: Role | null
  isAuthenticated: boolean
  setAuth: (response: AuthResponse) => void
  clearAuth: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      userId: null,
      displayName: null,
      email: null,
      role: null,
      isAuthenticated: false,
      setAuth: (response) =>
        set({
          token: response.accessToken,
          userId: response.userId,
          displayName: response.displayName,
          email: response.email,
          role: response.role,
          isAuthenticated: true,
        }),
      clearAuth: () =>
        set({
          token: null,
          userId: null,
          displayName: null,
          email: null,
          role: null,
          isAuthenticated: false,
        }),
    }),
    {
      name: 'mxkahoot-auth',
      partialize: (state) => ({ token: state.token, userId: state.userId,
        displayName: state.displayName, email: state.email, role: state.role,
        isAuthenticated: state.isAuthenticated }),
    }
  )
)
