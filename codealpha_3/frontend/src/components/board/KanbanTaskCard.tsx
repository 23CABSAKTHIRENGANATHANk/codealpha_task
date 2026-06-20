import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { motion } from 'framer-motion'
import { Calendar, MessageSquare, Paperclip, AlertCircle } from 'lucide-react'
import { useDispatch } from 'react-redux'
import { setActiveTask } from '@/store/uiSlice'
import type { Task } from '@/types'
import { cn, PRIORITY_COLORS, PRIORITY_ICONS, formatDate } from '@/lib/utils'

interface Props {
  task: Task
  columnId: string
  isDragging?: boolean
}

export default function KanbanTaskCard({ task, columnId, isDragging = false }: Props) {
  const dispatch = useDispatch()

  const { setNodeRef, attributes, listeners, transform, transition, isDragging: isSortableDragging } = useSortable({
    id: task.id,
    data: { type: 'Task', task, columnId },
    disabled: isDragging,
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const isOverdue = task.due_date && new Date(task.due_date) < new Date() && task.status !== 'done'

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: isSortableDragging ? 0.3 : 1, y: 0 }}
      whileHover={{ y: -1, boxShadow: '0 4px 20px rgba(0,0,0,0.15)' }}
      onClick={() => dispatch(setActiveTask(task.id))}
      className={cn(
        'bg-card border border-border rounded-xl p-3 cursor-pointer select-none transition-shadow',
        isSortableDragging && 'opacity-30',
        isDragging && 'rotate-2 shadow-2xl border-indigo-500'
      )}
    >
      {/* Priority + Labels */}
      <div className="flex items-center gap-1.5 mb-2 flex-wrap">
        <span className={cn('text-xs px-1.5 py-0.5 rounded font-medium inline-flex items-center gap-1', PRIORITY_COLORS[task.priority])}>
          <span>{PRIORITY_ICONS[task.priority]}</span>
          {task.priority}
        </span>
        {task.labels.map((label) => (
          <span key={label} className="text-xs px-1.5 py-0.5 bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400 rounded">
            {label}
          </span>
        ))}
      </div>

      {/* Title */}
      <h4 className="text-sm font-medium text-foreground line-clamp-2 mb-3">
        {task.title}
      </h4>

      {/* Footer */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-muted-foreground">
          {task.comment_count > 0 && (
            <span className="flex items-center gap-1 text-xs">
              <MessageSquare className="w-3 h-3" /> {task.comment_count}
            </span>
          )}
          {task.attachment_count > 0 && (
            <span className="flex items-center gap-1 text-xs">
              <Paperclip className="w-3 h-3" /> {task.attachment_count}
            </span>
          )}
          {isOverdue && (
            <span className="flex items-center gap-1 text-xs text-red-500">
              <AlertCircle className="w-3 h-3" /> Overdue
            </span>
          )}
          {task.due_date && !isOverdue && (
            <span className="flex items-center gap-1 text-xs">
              <Calendar className="w-3 h-3" /> {formatDate(task.due_date, 'MMM d')}
            </span>
          )}
        </div>

        {/* Assignee Avatar */}
        {task.assignee && (
          <div title={task.assignee.full_name}>
            {task.assignee.avatar ? (
              <img src={task.assignee.avatar} alt={task.assignee.full_name}
                className="w-6 h-6 rounded-full object-cover border border-border" />
            ) : (
              <div className="w-6 h-6 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                <span className="text-white text-[10px] font-bold">{task.assignee.full_name[0]}</span>
              </div>
            )}
          </div>
        )}
      </div>
    </motion.div>
  )
}
