export type Role = 'PLAYER' | 'CREATOR' | 'ORG_ADMIN' | 'SUPER_ADMIN'

export interface AuthResponse {
  accessToken: string
  tokenType: string
  userId: string
  displayName: string
  email: string
  role: Role
  avatarUrl?: string | null
}

export interface UserProfile {
  id: string
  email: string
  displayName: string
  role: Role
  enabled: boolean
  avatarUrl?: string | null
  createdAt: string
}
