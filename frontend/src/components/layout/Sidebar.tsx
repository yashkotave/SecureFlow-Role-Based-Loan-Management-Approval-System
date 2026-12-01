import { ArrowUpRight, CircleDollarSign, LayoutDashboard, LogOut, ShieldCheck } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '@/features/auth/AuthContext'
import type { Role } from '@/api/types'
import { APP_NAME } from '@/lib/constants'

interface SidebarProps {
  role: Role
}

export function Sidebar({ role }: SidebarProps) {
  const { logout } = useAuth()
  const base = role === 'ADMIN' ? '/admin' : '/app'
  const title = role === 'ADMIN' ? 'Administration' : 'My workspace'
  const links = [
    { to: base, label: 'Overview', icon: LayoutDashboard, end: true },
    ...(role === 'CUSTOMER'
      ? [{ to: '/app/loans', label: 'My loans', icon: CircleDollarSign, end: false }]
      : []),
  ]

  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r border-line bg-white px-4 py-6 lg:flex">
      <NavLink to={base} className="mb-9 flex items-center gap-3 px-3">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-forest text-mint">
          <ShieldCheck size={21} />
        </span>
        <span>
          <span className="block text-base font-bold tracking-tight text-ink">{APP_NAME}</span>
          <span className="block text-[11px] text-muted">{title}</span>
        </span>
      </NavLink>

      <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[.18em] text-slate-400">
        Workspace
      </p>
      <nav className="space-y-1">
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            end={end}
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                isActive ? 'bg-forest text-white' : 'text-muted hover:bg-paper hover:text-ink'
              }`
            }
          >
            <Icon size={17} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto">
        <div className="mb-4 rounded-2xl bg-paper p-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold text-ink">Need a hand?</span>
            <ArrowUpRight size={14} className="text-muted" />
          </div>
          <p className="text-xs leading-relaxed text-muted">
            Our support team is here to help you move forward.
          </p>
        </div>
        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted transition hover:bg-rose-50 hover:text-rose-700"
        >
          <LogOut size={17} /> Sign out
        </button>
      </div>
    </aside>
  )
}
