import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Bell, Check, CheckCheck, Trash2, Loader2 } from 'lucide-react'
import { notificationsApi } from '@/api'
import type { Notification } from '@/types'
import { timeAgo } from '@/lib/utils'
import toast from 'react-hot-toast'

const TYPE_COLORS: Record<string, string> = {
  task_assigned: 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400',
  new_comment: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400',
  mention: 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400',
  deadline_reminder: 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400',
  project_invitation: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400',
}

export default function NotificationsPage() {
  const queryClient = useQueryClient()

  const { data: notificationsData, isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => notificationsApi.list(),
    select: (res) => res.data,
  })

  const { mutate: markAllRead } = useMutation({
    mutationFn: () => notificationsApi.markAllRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] })
      toast.success('All marked as read')
    },
  })

  const { mutate: markRead } = useMutation({
    mutationFn: (id: string) => notificationsApi.markRead(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  })

  const { mutate: deleteNotif } = useMutation({
    mutationFn: (id: string) => notificationsApi.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  })

  const notifications = notificationsData?.results || []
  const unreadCount = (notificationsData as { unread_count?: number })?.unread_count || 0

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Notifications</h1>
          {unreadCount > 0 && (
            <p className="text-muted-foreground text-sm mt-0.5">{unreadCount} unread notifications</p>
          )}
        </div>
        {unreadCount > 0 && (
          <button
            onClick={() => markAllRead()}
            className="flex items-center gap-2 px-3 py-1.5 text-sm text-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-lg transition-colors"
          >
            <CheckCheck className="w-4 h-4" /> Mark all read
          </button>
        )}
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
        </div>
      ) : notifications.length === 0 ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center h-64 text-center">
          <Bell className="w-16 h-16 text-muted-foreground/30 mb-4" />
          <h3 className="text-lg font-semibold mb-1">All caught up!</h3>
          <p className="text-muted-foreground text-sm">No notifications to show</p>
        </motion.div>
      ) : (
        <div className="space-y-2">
          {notifications.map((notif: Notification, i: number) => (
            <motion.div
              key={notif.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className={`flex items-start gap-4 p-4 rounded-xl border transition-all ${
                notif.is_read
                  ? 'bg-card border-border'
                  : 'bg-indigo-50/50 dark:bg-indigo-900/10 border-indigo-200 dark:border-indigo-800'
              }`}
            >
              {/* Sender Avatar */}
              {notif.sender ? (
                notif.sender.avatar ? (
                  <img src={notif.sender.avatar} alt={notif.sender.full_name} className="w-9 h-9 rounded-full shrink-0" />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shrink-0">
                    <span className="text-white text-sm font-bold">{notif.sender.full_name[0]}</span>
                  </div>
                )
              ) : (
                <div className="w-9 h-9 rounded-full bg-muted flex items-center justify-center shrink-0">
                  <Bell className="w-4 h-4 text-muted-foreground" />
                </div>
              )}

              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${TYPE_COLORS[notif.notification_type] || 'bg-muted text-muted-foreground'} capitalize mr-2`}>
                      {notif.notification_type.replace('_', ' ')}
                    </span>
                    {!notif.is_read && (
                      <span className="inline-block w-2 h-2 rounded-full bg-indigo-500 ml-1 mb-0.5" />
                    )}
                  </div>
                  <span className="text-xs text-muted-foreground whitespace-nowrap">{timeAgo(notif.created_at)}</span>
                </div>
                <p className="text-sm font-medium text-foreground mt-1">{notif.title}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{notif.message}</p>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {!notif.is_read && (
                  <button onClick={() => markRead(notif.id)} className="p-1.5 rounded-lg hover:bg-accent transition-colors" title="Mark read">
                    <Check className="w-3.5 h-3.5 text-muted-foreground" />
                  </button>
                )}
                <button onClick={() => deleteNotif(notif.id)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors" title="Delete">
                  <Trash2 className="w-3.5 h-3.5 text-red-400" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
