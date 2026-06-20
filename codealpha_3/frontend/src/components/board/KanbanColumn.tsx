import { useRef } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { motion } from 'framer-motion'
import { Plus, MoreHorizontal, GripVertical } from 'lucide-react'
import type { Column } from '@/types'
import KanbanTaskCard from './KanbanTaskCard'

interface Props {
  column: Column
  onAddTask: (columnId: string) => void
}

const COLUMN_COLORS: Record<string, string> = {
  'To Do': 'bg-slate-500',
  'In Progress': 'bg-indigo-500',
  'Review': 'bg-amber-500',
  'Done': 'bg-emerald-500',
}

export default function KanbanColumn({ column, onAddTask }: Props) {
  const {
    setNodeRef, attributes, listeners, transform, transition, isDragging,
  } = useSortable({
    id: column.id,
    data: { type: 'Column', column },
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  const colorDot = COLUMN_COLORS[column.title] || 'bg-indigo-500'

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col w-72 shrink-0 bg-muted/30 border border-border rounded-xl overflow-hidden"
    >
      {/* Column Header */}
      <div className="flex items-center gap-2 px-3 py-3 border-b border-border bg-card/50">
        <button {...attributes} {...listeners} className="p-0.5 hover:bg-accent rounded cursor-grab active:cursor-grabbing">
          <GripVertical className="w-3.5 h-3.5 text-muted-foreground" />
        </button>
        <div className={`w-2 h-2 rounded-full ${colorDot}`} />
        <h3 className="font-semibold text-sm text-foreground flex-1">{column.title}</h3>
        <span className="text-xs font-medium bg-muted text-muted-foreground rounded-full px-2 py-0.5">
          {column.task_count}
        </span>
        <button className="p-1 rounded hover:bg-accent transition-colors">
          <MoreHorizontal className="w-3.5 h-3.5 text-muted-foreground" />
        </button>
      </div>

      {/* Tasks */}
      <div className="flex-1 overflow-y-auto p-2 space-y-2 min-h-0" style={{ maxHeight: 'calc(100vh - 220px)' }}>
        <SortableContext
          items={column.tasks.map((t) => t.id)}
          strategy={verticalListSortingStrategy}
        >
          {column.tasks.map((task) => (
            <KanbanTaskCard key={task.id} task={task} columnId={column.id} />
          ))}
        </SortableContext>

        {column.tasks.length === 0 && (
          <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
            <div className="w-8 h-8 border-2 border-dashed border-border rounded-lg flex items-center justify-center mb-2">
              <Plus className="w-4 h-4" />
            </div>
            <p className="text-xs">Drop tasks here</p>
          </div>
        )}
      </div>

      {/* Add Task Button */}
      <div className="p-2 border-t border-border">
        <button
          onClick={() => onAddTask(column.id)}
          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-accent rounded-lg transition-all"
        >
          <Plus className="w-3.5 h-3.5" />
          Add task
        </button>
      </div>
    </motion.div>
  )
}
