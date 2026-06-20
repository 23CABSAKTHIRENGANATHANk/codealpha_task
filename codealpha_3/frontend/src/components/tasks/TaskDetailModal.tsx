import { useDispatch } from 'react-redux'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import {
  X, Calendar, Tag, User, Paperclip, MessageSquare,
  AlertCircle, Flag, Copy, Trash2, Loader2, Clock
} from 'lucide-react'
import { tasksApi, commentsApi } from '@/api'
import { setActiveTask } from '@/store/uiSlice'
import { cn, PRIORITY_COLORS, STATUS_COLORS, timeAgo, formatDate } from '@/lib/utils'
import CommentThread from '@/components/comments/CommentThread'
import toast from 'react-hot-toast'

interface Props {
  taskId: string
}

export default function TaskDetailModal({ taskId }: Props) {
  const dispatch = useDispatch()
  const queryClient = useQueryClient()

  const { data: task, isLoading } = useQuery({
    queryKey: ['task', taskId],
    queryFn: () => tasksApi.getById(taskId),
    select: (res) => res.data.data,
  })

  const { mutate: deleteTask } = useMutation({
    mutationFn: () => tasksApi.delete(taskId),
    onSuccess: () => {
      toast.success('Task deleted')
      dispatch(setActiveTask(null))
      queryClient.invalidateQueries({ queryKey: ['board'] })
    },
  })

  const { mutate: duplicateTask } = useMutation({
    mutationFn: () => tasksApi.duplicate(taskId),
    onSuccess: () => {
      toast.success('Task duplicated')
      queryClient.invalidateQueries({ queryKey: ['board'] })
    },
  })

  const onClose = () => dispatch(setActiveTask(null))

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <motion.div
        initial={{ scale: 0.95, y: 10 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 10 }}
        className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col"
      >
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
          </div>
        ) : task ? (
          <>
            {/* Header */}
            <div className="flex items-start justify-between p-5 border-b border-border">
              <div className="flex-1 min-w-0 mr-4">
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium capitalize', PRIORITY_COLORS[task.priority])}>
                    <Flag className="inline w-3 h-3 mr-1" />
                    {task.priority}
                  </span>
                  <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium capitalize', STATUS_COLORS[task.status])}>
                    {task.status.replace('_', ' ')}
                  </span>
                </div>
                <h2 className="text-xl font-bold text-foreground">{task.title}</h2>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => duplicateTask()} className="p-1.5 rounded-lg hover:bg-accent transition-colors" title="Duplicate">
                  <Copy className="w-4 h-4 text-muted-foreground" />
                </button>
                <button
                  onClick={() => { if (confirm('Delete this task?')) deleteTask() }}
                  className="p-1.5 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors" title="Delete"
                >
                  <Trash2 className="w-4 h-4 text-red-500" />
                </button>
                <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-accent transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto">
              <div className="grid grid-cols-3 gap-0 divide-x divide-border">
                {/* Main */}
                <div className="col-span-2 p-5 space-y-5">
                  {/* Description */}
                  <div>
                    <h3 className="text-sm font-semibold text-foreground mb-2">Description</h3>
                    {task.description ? (
                      <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">{task.description}</p>
                    ) : (
                      <p className="text-sm text-muted-foreground/60 italic">No description</p>
                    )}
                  </div>

                  {/* Labels */}
                  {task.labels.length > 0 && (
                    <div>
                      <h3 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2"><Tag className="w-3.5 h-3.5" />Labels</h3>
                      <div className="flex flex-wrap gap-1.5">
                        {task.labels.map((l) => (
                          <span key={l} className="text-xs px-2 py-0.5 bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400 rounded-full">{l}</span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Attachments */}
                  {task.attachments.length > 0 && (
                    <div>
                      <h3 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2"><Paperclip className="w-3.5 h-3.5" />Attachments</h3>
                      <div className="space-y-1.5">
                        {task.attachments.map((a) => (
                          <a key={a.id} href={a.file_url} target="_blank" rel="noreferrer"
                            className="flex items-center gap-2 p-2 bg-muted/50 rounded-lg hover:bg-muted text-sm text-foreground transition-colors"
                          >
                            <Paperclip className="w-3.5 h-3.5 text-muted-foreground" />
                            <span className="flex-1 truncate">{a.file_name}</span>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Comments */}
                  <div>
                    <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                      <MessageSquare className="w-3.5 h-3.5" />Comments
                      {task.comment_count > 0 && (
                        <span className="text-xs font-normal text-muted-foreground">({task.comment_count})</span>
                      )}
                    </h3>
                    <CommentThread taskId={task.id} />
                  </div>
                </div>

                {/* Sidebar */}
                <div className="p-5 space-y-5">
                  {/* Assignee */}
                  <div>
                    <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <User className="w-3 h-3" />Assignee
                    </h3>
                    {task.assignee ? (
                      <div className="flex items-center gap-2">
                        {task.assignee.avatar ? (
                          <img src={task.assignee.avatar} alt={task.assignee.full_name} className="w-7 h-7 rounded-full" />
                        ) : (
                          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                            <span className="text-white text-xs font-bold">{task.assignee.full_name[0]}</span>
                          </div>
                        )}
                        <span className="text-sm text-foreground">{task.assignee.full_name}</span>
                      </div>
                    ) : (
                      <span className="text-sm text-muted-foreground">Unassigned</span>
                    )}
                  </div>

                  {/* Due Date */}
                  <div>
                    <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <Calendar className="w-3 h-3" />Due Date
                    </h3>
                    {task.due_date ? (
                      <div className={cn('text-sm', new Date(task.due_date) < new Date() && task.status !== 'done' ? 'text-red-500' : 'text-foreground')}>
                        {formatDate(task.due_date, 'MMM d, yyyy')}
                        {new Date(task.due_date) < new Date() && task.status !== 'done' && (
                          <div className="flex items-center gap-1 text-xs text-red-500 mt-0.5">
                            <AlertCircle className="w-3 h-3" />Overdue
                          </div>
                        )}
                      </div>
                    ) : (
                      <span className="text-sm text-muted-foreground">No due date</span>
                    )}
                  </div>

                  {/* Created */}
                  <div>
                    <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <Clock className="w-3 h-3" />Created
                    </h3>
                    <div className="text-sm text-foreground">{formatDate(task.created_at)}</div>
                    <div className="text-xs text-muted-foreground">{timeAgo(task.created_at)}</div>
                    {task.created_by && (
                      <div className="text-xs text-muted-foreground mt-0.5">by {task.created_by.full_name}</div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : null}
      </motion.div>
    </motion.div>
  )
}
