import { useDispatch, useSelector } from 'react-redux'
import { useLocation, Link } from 'react-router-dom'
import { Menu, Search, Bell, ChevronRight } from 'lucide-react'
import type { RootState } from '@/store'
import { toggleSidebar, openCommandPalette } from '@/store/uiSlice'
import { useQuery } from '@tanstack/react-query'
import { notificationsApi } from '@/api'

export default function Header() {
  const dispatch = useDispatch()
  const location = useLocation()
  const { user } = useSelector((state: RootState) => state.auth)

  // Get unread notification count
  const { data: notifications } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => notificationsApi.list(),
    refetchInterval: 30000, // Poll every 30s
  })

  // Build breadcrumbs from path
  const segments = location.pathname.split('/').filter(Boolean)
  const breadcrumbs = segments.map((seg, i) => ({
    label: seg.charAt(0).toUpperCase() + seg.slice(1),
    to: '/' + segments.slice(0, i + 1).join('/'),
  }))

  const unreadCount = (notifications?.data as { unread_count?: number })?.unread_count || 0

  return (
    <header className="h-14 border-b border-border bg-background/80 backdrop-blur-sm flex items-center gap-4 px-4 sticky top-0 z-20">
      {/* Sidebar toggle */}
      <button
        onClick={() => dispatch(toggleSidebar())}
        className="p-2 rounded-lg hover:bg-accent transition-colors"
      >
        <Menu className="w-4 h-4" />
      </button>

      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1 text-sm min-w-0 flex-1">
        {breadcrumbs.map((crumb, i) => (
          <div key={crumb.to} className="flex items-center gap-1">
            {i > 0 && <ChevronRight className="w-3 h-3 text-muted-foreground" />}
            <Link
              to={crumb.to}
              className={`capitalize transition-colors hover:text-foreground ${
                i === breadcrumbs.length - 1
                  ? 'text-foreground font-medium'
                  : 'text-muted-foreground'
              }`}
            >
              {crumb.label}
            </Link>
          </div>
        ))}
      </nav>

      {/* Search */}
      <button
        onClick={() => dispatch(openCommandPalette())}
        className="flex items-center gap-2 px-3 py-1.5 bg-muted rounded-lg text-sm text-muted-foreground hover:bg-accent transition-colors"
      >
        <Search className="w-3.5 h-3.5" />
        <span>Search...</span>
        <kbd className="hidden sm:inline text-xs bg-background border border-border rounded px-1 py-0.5 font-mono">⌘K</kbd>
      </button>

      {/* Notifications */}
      <Link to="/notifications" className="relative p-2 rounded-lg hover:bg-accent transition-colors">
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 rounded-full text-white text-[10px] flex items-center justify-center font-bold">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </Link>

      {/* Avatar */}
      <Link to="/profile">
        {user?.avatar ? (
          <img src={user.avatar} alt={user.full_name} className="w-8 h-8 rounded-full object-cover ring-2 ring-border" />
        ) : (
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center ring-2 ring-border">
            <span className="text-white text-xs font-bold">{user?.first_name?.[0]}{user?.last_name?.[0]}</span>
          </div>
        )}
      </Link>
    </header>
  )
}
