import { useState } from 'react'
import type { ReactNode } from 'react'
import { X } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { Sidebar } from '@/components/layout/Sidebar'
import { Topbar } from '@/components/layout/Topbar'
import { useAuth } from '@/features/auth/AuthContext'

export function AppShell({ children }: { children: ReactNode }) {
  const { role } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)
  if (!role) return null

  return (
    <div className="min-h-screen bg-paper text-ink">
      <div className="flex min-h-screen">
        <Sidebar role={role} />
        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar onMenuClick={() => setMobileOpen(true)} />
          <main className="flex-1 p-5 sm:p-8">{children}</main>
          <footer className="border-t border-line px-5 py-4 text-xs text-muted sm:px-8">
            SecureFlow · Loan management and approval
          </footer>
        </div>
      </div>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 bg-ink/40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <aside
            className="flex h-full w-[min(19rem,85vw)] flex-col border-r border-line bg-white p-5"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-6 flex items-center justify-between">
              <span className="font-bold text-ink">SecureFlow</span>
              <button
                type="button"
                aria-label="Close navigation"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-2 text-muted hover:bg-paper"
              >
                <X size={18} />
              </button>
            </div>
            <nav className="space-y-2">
              <NavLink
                to={role === 'ADMIN' ? '/admin' : '/app'}
                onClick={() => setMobileOpen(false)}
                className="block rounded-xl bg-paper px-4 py-3 text-sm font-medium text-ink"
              >
                Overview
              </NavLink>
              {role === 'CUSTOMER' && (
                <>
                  <NavLink
                    to="/app/loans"
                    onClick={() => setMobileOpen(false)}
                    className="block rounded-lg px-4 py-3 text-sm font-medium text-muted hover:bg-paper"
                  >
                    My loans
                  </NavLink>
                  <NavLink
                    to="/app/apply"
                    onClick={() => setMobileOpen(false)}
                    className="block rounded-lg px-4 py-3 text-sm font-medium text-muted hover:bg-paper"
                  >
                    Apply for a loan
                  </NavLink>
                </>
              )}
              {role === 'ADMIN' && (
                <NavLink
                  to="/admin/applications"
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-lg px-4 py-3 text-sm font-medium text-muted hover:bg-paper"
                >
                  All applications
                </NavLink>
              )}
            </nav>
          </aside>
        </div>
      )}
    </div>
  )
}
