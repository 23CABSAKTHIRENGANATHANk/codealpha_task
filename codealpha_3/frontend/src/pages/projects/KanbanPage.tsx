import { useState, useCallback } from 'react'
import { useParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  DndContext, DragOverlay, closestCorners, PointerSensor, useSensor, useSensors,
  type DragStartEvent, type DragEndEvent, type DragOverEvent
} from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy, arrayMove } from '@dnd-kit/sortable'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Loader2, Settings2 } from 'lucide-react'
import { boardApi, tasksApi } from '@/api'
import type { Column, Task } from '@/types'
import KanbanColumn from '@/components/board/KanbanColumn'
import KanbanTaskCard from '@/components/board/KanbanTaskCard'
import TaskFormModal from '@/components/tasks/TaskFormModal'
import { useWebSocket } from '@/hooks/useWebSocket'
import toast from 'react-hot-toast'

export default function KanbanPage() {
  const { id: projectId } = useParams<{ id: string }>()
  const queryClient = useQueryClient()

  const [activeTask, setActiveTask] = useState<Task | null>(null)
  const [activeColumn, setActiveColumn] = useState<Column | null>(null)
  const [showTaskForm, setShowTaskForm] = useState(false)
  const [selectedColumnId, setSelectedColumnId] = useState<string | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  )

  const { data: boardData, isLoading } = useQuery({
    queryKey: ['board', projectId],
    queryFn: () => boardApi.getBoard(projectId!),
    select: (res) => res.data.data,
    enabled: !!projectId,
  })

  // Connect to WebSocket for real-time updates
  const wsUrl = import.meta.env.VITE_WS_URL 
    ? `${import.meta.env.VITE_WS_URL}/ws/project/${projectId}/`
    : `${window.location.protocol === 'https:' ? 'wss:' : 'ws:'}//${window.location.hostname}:8000/ws/project/${projectId}/`

  useWebSocket(wsUrl, {
    onMessage: (data: any) => {
      if (['task_created', 'task_updated', 'task_deleted', 'task_moved', 'new_comment'].includes(data.type)) {
        queryClient.invalidateQueries({ queryKey: ['board', projectId] })
      }
    },
    enabled: !!projectId,
  })

  const moveTaskMutation = useMutation({
    mutationFn: ({ taskId, columnId, order }: { taskId: string; columnId: string; order: number }) =>
      tasksApi.move(taskId, columnId, order),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['board', projectId] })
    },
    onError: () => toast.error('Failed to move task'),
  })

  const reorderColumnsMutation = useMutation({
    mutationFn: (columns: { id: string; order: number }[]) =>
      boardApi.reorderColumns(boardData!.id, columns),
  })

  const handleDragStart = useCallback((event: DragStartEvent) => {
    const { active } = event
    if (active.data.current?.type === 'Task') {
      setActiveTask(active.data.current.task)
    } else if (active.data.current?.type === 'Column') {
      setActiveColumn(active.data.current.column)
    }
  }, [])

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    setActiveTask(null)
    setActiveColumn(null)
    const { active, over } = event
    if (!over || !boardData) return

    // Handle column reorder
    if (active.data.current?.type === 'Column' && over.data.current?.type === 'Column') {
      const columns = boardData.columns
      const oldIndex = columns.findIndex((c) => c.id === active.id)
      const newIndex = columns.findIndex((c) => c.id === over.id)
      if (oldIndex !== newIndex) {
        const reordered = arrayMove(columns, oldIndex, newIndex).map((c, i) => ({ ...c, order: i }))
        reorderColumnsMutation.mutate(reordered.map((c) => ({ id: c.id, order: c.order })))
        // Optimistic update
        queryClient.setQueryData(['board', projectId], (old: typeof boardData) =>
          old ? { ...old, data: { ...old, columns: reordered } } : old
        )
      }
      return
    }

    // Handle task move
    if (active.data.current?.type === 'Task') {
      const task = active.data.current.task as Task
      const targetColumnId = over.data.current?.columnId || over.id as string
      const targetColumn = boardData.columns.find((c) => c.id === targetColumnId)
      if (!targetColumn) return
      const newOrder = targetColumn.tasks.length
      moveTaskMutation.mutate({ taskId: task.id, columnId: targetColumnId, order: newOrder })
    }
  }, [boardData, moveTaskMutation, reorderColumnsMutation, queryClient, projectId])

  const handleDragOver = useCallback((event: DragOverEvent) => {
    // Preview logic can be handled here for real-time column highlighting
  }, [])

  const handleAddTask = (columnId: string) => {
    setSelectedColumnId(columnId)
    setShowTaskForm(true)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
      </div>
    )
  }

  if (!boardData) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">Board not found</p>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col">
      {/* Board header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-border">
        <h1 className="text-lg font-semibold text-foreground">Kanban Board</h1>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-3 py-1.5 text-sm text-muted-foreground hover:bg-accent rounded-lg transition-colors">
            <Settings2 className="w-4 h-4" />
            <span className="hidden sm:inline">Configure</span>
          </button>
        </div>
      </div>

      {/* Board */}
      <div className="flex-1 overflow-x-auto overflow-y-hidden">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDragOver={handleDragOver}
        >
          <div className="flex gap-4 p-6 h-full min-h-0">
            <SortableContext
              items={boardData.columns.map((c) => c.id)}
              strategy={verticalListSortingStrategy}
            >
              <AnimatePresence>
                {boardData.columns.map((column) => (
                  <KanbanColumn
                    key={column.id}
                    column={column}
                    onAddTask={handleAddTask}
                  />
                ))}
              </AnimatePresence>
            </SortableContext>

            {/* Add Column */}
            <motion.button
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              whileHover={{ scale: 1.02 }}
              onClick={() => {
                const name = window.prompt('Column name:')
                if (name?.trim()) {
                  boardApi.createColumn(boardData.id, { title: name.trim() }).then(() => {
                    queryClient.invalidateQueries({ queryKey: ['board', projectId] })
                  })
                }
              }}
              className="flex items-center gap-2 px-4 py-3 bg-muted/50 hover:bg-muted border border-dashed border-border rounded-xl h-fit text-muted-foreground text-sm font-medium transition-all whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              Add Column
            </motion.button>
          </div>

          {/* Drag Overlay */}
          <DragOverlay>
            {activeTask && (
              <div className="rotate-2 opacity-95">
                <KanbanTaskCard task={activeTask} columnId={activeTask.column} isDragging />
              </div>
            )}
          </DragOverlay>
        </DndContext>
      </div>

      {/* Task Form Modal */}
      <AnimatePresence>
        {showTaskForm && selectedColumnId && projectId && (
          <TaskFormModal
            projectId={projectId}
            columnId={selectedColumnId}
            onClose={() => { setShowTaskForm(false); setSelectedColumnId(null) }}
            onSuccess={() => {
              queryClient.invalidateQueries({ queryKey: ['board', projectId] })
              setShowTaskForm(false)
            }}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
