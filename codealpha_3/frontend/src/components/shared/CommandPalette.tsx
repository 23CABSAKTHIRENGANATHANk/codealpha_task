import { useState, useEffect, useCallback } from 'react'
import { useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Search, FolderKanban, LayoutDashboard, Bell, User, Zap } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { projectsApi } from '@/api'
import { closeCommandPalette } from '@/store/uiSlice'

interface Props { onClose: () => void }

interface Command {
  id: string
  label: string
  subtitle?: string
  icon: LucideIcon
  to: string
  color?: string
}

const STATIC_COMMANDS: Command[] = [
  { id: 'dashboard', label: 'Go to Dashboard', icon: LayoutDashboard, to: '/dashboard' },
  { id: 'projects', label: 'View All Projects', icon: FolderKanban, to: '/projects' },
  { id: 'notifications', label: 'Notifications', icon: Bell, to: '/notifications' },
  { id: 'profile', label: 'My Profile', icon: User, to: '/profile' },
]

export default function CommandPalette({ onClose }: Props) {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(0)

  const { data: projects } = useQuery({
    queryKey: ['projects'],
    queryFn: () => projectsApi.list(),
    select: (res) => res.data.data,
  })

  const projectCommands: Command[] = projects?.map((p) => ({
    id: p.id,
    label: p.title,
    subtitle: 'Open board',
    icon: FolderKanban,
    to: `/projects/${p.id}/board`,
    color: p.color,
  })) || []

  const allCommands: Command[] = [...STATIC_COMMANDS, ...projectCommands]

  const filtered = query.trim()
    ? allCommands.filter((c) => c.label.toLowerCase().includes(query.toLowerCase()))
    : allCommands

  const handleSelect = useCallback((to: string) => {
    navigate(to)
    dispatch(closeCommandPalette())
    onClose()
  }, [navigate, dispatch, onClose])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { dispatch(closeCommandPalette()); onClose() }
      if (e.key === 'ArrowDown') setSelected((s) => Math.min(s + 1, filtered.length - 1))
      if (e.key === 'ArrowUp') setSelected((s) => Math.max(s - 1, 0))
      if (e.key === 'Enter' && filtered[selected]) handleSelect(filtered[selected].to)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [filtered, selected, dispatch, onClose, handleSelect])

  useEffect(() => setSelected(0), [query])

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-start justify-center pt-24 px-4"
      onClick={(e) => { if (e.target === e.currentTarget) { dispatch(closeCommandPalette()); onClose() } }}
    >
      <motion.div
        initial={{ scale: 0.95, y: -20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: -20 }}
        className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden"
      >
        {/* Search Input */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
          <Search className="w-4 h-4 text-muted-foreground shrink-0" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search commands, projects..."
            className="flex-1 text-sm bg-transparent focus:outline-none text-foreground placeholder:text-muted-foreground"
          />
          <kbd className="text-xs bg-muted border border-border rounded px-1.5 py-0.5 text-muted-foreground font-mono">ESC</kbd>
        </div>

        {/* Results */}
        <div className="max-h-80 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center py-8 text-muted-foreground">
              <Zap className="w-8 h-8 mb-2 opacity-40" />
              <p className="text-sm">No results for &quot;{query}&quot;</p>
            </div>
          ) : (
            filtered.map((cmd, i) => {
              const Icon = cmd.icon
              return (
                <motion.button
                  key={cmd.id}
                  onClick={() => handleSelect(cmd.to)}
                  onMouseEnter={() => setSelected(i)}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.03 }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors ${
                    selected === i ? 'bg-indigo-500 text-white' : 'hover:bg-accent text-foreground'
                  }`}
                >
                  {cmd.color ? (
                    <div
                      className="w-6 h-6 rounded-lg flex items-center justify-center text-white text-xs font-bold"
                      style={{ backgroundColor: cmd.color }}
                    >
                      {cmd.label[0]}
                    </div>
                  ) : (
                    <Icon className="w-4 h-4 shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <span className="text-sm font-medium">{cmd.label}</span>
                    {cmd.subtitle && (
                      <span className={`text-xs ml-2 ${selected === i ? 'text-indigo-200' : 'text-muted-foreground'}`}>
                        {cmd.subtitle}
                      </span>
                    )}
                  </div>
                </motion.button>
              )
            })
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-2.5 border-t border-border flex items-center justify-between">
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span><kbd className="bg-muted border border-border rounded px-1">↑↓</kbd> navigate</span>
            <span><kbd className="bg-muted border border-border rounded px-1">⏎</kbd> select</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Zap className="w-3 h-3 text-indigo-500" />
            <span>TaskFlow Pro</span>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
