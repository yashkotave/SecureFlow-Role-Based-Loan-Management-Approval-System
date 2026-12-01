import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { useAuth } from '@/features/auth/AuthContext'
import { LoginPage } from '@/features/auth/LoginPage'
import { RegisterPage } from '@/features/auth/RegisterPage'
import { AdminApplicationsPage, AdminDashboardPage } from '@/features/loans/AdminPages'
import {
  ApplyForLoanPage,
  CustomerLoanDetailPage,
  CustomerLoansPage,
  CustomerOverviewPage,
} from '@/features/loans/CustomerPages'
import { ProtectedRoute } from '@/routes/ProtectedRoute'
import { PublicRoute } from '@/routes/PublicRoute'
import { RoleRoute } from '@/routes/RoleRoute'
import { ForbiddenPage, NotFoundPage } from '@/routes/StatusPages'
import { ROLE_HOME } from '@/lib/constants'

export function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route element={<PublicRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<RoleRoute role="CUSTOMER" />}>
          <Route
            path="/app"
            element={
              <AppShell>
                <CustomerOverviewPage />
              </AppShell>
            }
          />
          <Route
            path="/app/loans"
            element={
              <AppShell>
                <CustomerLoansPage />
              </AppShell>
            }
          />
          <Route
            path="/app/loans/:loanId"
            element={
              <AppShell>
                <CustomerLoanDetailPage />
              </AppShell>
            }
          />
          <Route
            path="/app/apply"
            element={
              <AppShell>
                <ApplyForLoanPage />
              </AppShell>
            }
          />
        </Route>
        <Route element={<RoleRoute role="ADMIN" />}>
          <Route
            path="/admin"
            element={
              <AppShell>
                <AdminDashboardPage />
              </AppShell>
            }
          />
          <Route
            path="/admin/applications"
            element={
              <AppShell>
                <AdminApplicationsPage />
              </AppShell>
            }
          />
        </Route>
      </Route>

      <Route path="/403" element={<ForbiddenPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

function HomeRedirect() {
  const { user, isLoading } = useAuth()
  if (isLoading) return null
  return <Navigate to={user ? ROLE_HOME[user.role] : '/login'} replace />
}
