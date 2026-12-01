import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '@/features/auth/AuthContext'
import { Spinner } from '@/components/ui/Spinner'
import { ROLE_HOME } from '@/lib/constants'

export function PublicRoute() {
  const { user, isLoading } = useAuth()
  if (isLoading) {
    return (
      <div className="grid min-h-screen place-items-center bg-paper">
        <Spinner size="lg" label="Restoring your session" />
      </div>
    )
  }
  if (user) return <Navigate to={ROLE_HOME[user.role]} replace />
  return <Outlet />
}
