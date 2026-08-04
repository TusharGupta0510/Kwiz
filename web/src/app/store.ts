import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Role, AuthResponse } from '@apptypes/user.types'

interface AuthState {
  token: string | null
  userId: string | null
  displayName: string | null
  email: string | null
  role: Role | null
  avatarUrl: string | null
  isAuthenticated: boolean
  setAuth: (response: AuthResponse) => void
  setDisplayName: (displayName: string) => void
  setAvatarUrl: (avatarUrl: string | null) => void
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
      avatarUrl: null,
      isAuthenticated: false,
      setAuth: (response) =>
        set({
          token: response.accessToken,
          userId: response.userId,
          displayName: response.displayName,
          email: response.email,
          role: response.role,
          avatarUrl: response.avatarUrl ?? null,
          isAuthenticated: true,
        }),
      setDisplayName: (displayName) => set({ displayName }),
      setAvatarUrl: (avatarUrl) => set({ avatarUrl }),
      clearAuth: () =>
        set({
          token: null,
          userId: null,
          displayName: null,
          email: null,
          role: null,
          avatarUrl: null,
          isAuthenticated: false,
        }),
    }),
    {
      name: 'brainstorm-auth',
      partialize: (state) => ({ token: state.token, userId: state.userId,
        displayName: state.displayName, email: state.email, role: state.role,
        avatarUrl: state.avatarUrl, isAuthenticated: state.isAuthenticated }),
    }
  )
)
