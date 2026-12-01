import { Bell, LogOut, Menu } from 'lucide-react'
import { useAuth } from '@/features/auth/AuthContext'
import { useToast } from '@/components/ui/Toast'

interface TopbarProps {
  onMenuClick?: () => void
}

export function Topbar({ onMenuClick }: TopbarProps) {
  const { user, logout } = useAuth()
  const { showToast } = useToast()
  const initials = user?.fullName
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  return (
    <header className="flex h-[76px] items-center justify-between border-b border-line bg-white/90 px-5 backdrop-blur sm:px-8">
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Open navigation"
        className="rounded-lg p-2 text-muted hover:bg-paper lg:hidden"
      >
        <Menu size={20} />
      </button>
      <div className="hidden text-sm text-muted sm:block">
        Welcome back, <span className="font-semibold text-ink">{user?.fullName.split(' ')[0]}</span>
      </div>
      <div className="ml-auto flex items-center gap-3">
        <button
          type="button"
          aria-label="Notifications"
          onClick={() => showToast('You are all caught up.', 'info')}
          className="relative rounded-xl p-2.5 text-muted transition hover:bg-paper hover:text-ink"
        >
          <Bell size={18} />
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-emerald-500" />
        </button>
        <span className="hidden h-8 w-px bg-line sm:block" />
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-mint text-xs font-bold text-forest">
            {initials}
          </span>
          <div className="hidden sm:block">
            <p className="text-xs font-semibold text-ink">{user?.fullName}</p>
            <p className="text-[11px] capitalize text-muted">{user?.role.toLowerCase()}</p>
          </div>
        </div>
        <button
          type="button"
          aria-label="Sign out"
          onClick={logout}
          className="ml-1 rounded-lg p-2 text-muted hover:bg-paper hover:text-ink lg:hidden"
        >
          <LogOut size={17} />
        </button>
      </div>
    </header>
  )
}
