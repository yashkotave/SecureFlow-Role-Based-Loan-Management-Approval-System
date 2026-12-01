import { LogOut, Menu } from 'lucide-react'
import { useAuth } from '@/features/auth/AuthContext'
import { Badge } from '@/components/ui/Badge'

interface TopbarProps {
  onMenuClick?: () => void
}

export function Topbar({ onMenuClick }: TopbarProps) {
  const { user, logout } = useAuth()
  const initials = user?.fullName
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  return (
    <header className="flex h-[76px] items-center justify-between border-b border-line bg-white px-5 sm:px-8">
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Open navigation"
        className="rounded-lg p-2 text-muted hover:bg-paper lg:hidden"
      >
        <Menu size={20} />
      </button>
      <div className="hidden text-sm font-medium text-ink sm:block">{user?.fullName}</div>
      <div className="ml-auto flex items-center gap-3">
        <span className="hidden h-8 w-px bg-line sm:block" />
        <div className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-accent-soft text-xs font-bold text-accent">
            {initials}
          </span>
          <p className="max-w-24 truncate text-xs font-semibold text-ink sm:max-w-40">
            {user?.fullName}
          </p>
          <Badge>{user?.role}</Badge>
        </div>
        <button
          type="button"
          aria-label="Sign out"
          title="Sign out"
          onClick={logout}
          className="ml-1 rounded-lg p-2 text-muted hover:bg-paper hover:text-ink"
        >
          <LogOut size={17} />
        </button>
      </div>
    </header>
  )
}
