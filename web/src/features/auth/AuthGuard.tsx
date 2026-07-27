import { Navigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '@app/store'
import type { Role } from '@apptypes/user.types'

interface AuthGuardProps {
  children: React.ReactNode
  requiredRole?: Role
}

export default function AuthGuard({ children, requiredRole }: AuthGuardProps) {
  const { isAuthenticated, role } = useAuthStore()
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (requiredRole && role !== requiredRole) {
    return <Navigate to="/" replace />
  }

  return <>{children}</>
}
