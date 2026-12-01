import { Navigate, Outlet } from 'react-router-dom'
import type { Role } from '@/api/types'
import { useAuth } from '@/features/auth/AuthContext'

interface RoleRouteProps {
  role: Role
}

export function RoleRoute({ role }: RoleRouteProps) {
  const { user } = useAuth()
  if (user?.role !== role) return <Navigate to="/403" replace />
  return <Outlet />
}
