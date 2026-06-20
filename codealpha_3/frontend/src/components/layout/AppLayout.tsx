import { Outlet } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { motion, AnimatePresence } from 'framer-motion'
import type { RootState } from '@/store'
import Sidebar from './Sidebar'
import Header from './Header'
import CommandPalette from '@/components/shared/CommandPalette'
import TaskDetailModal from '@/components/tasks/TaskDetailModal'
import { closeCommandPalette } from '@/store/uiSlice'

export default function AppLayout() {
  const dispatch = useDispatch()
  const { sidebarOpen, commandPaletteOpen, activeTaskId } = useSelector((state: RootState) => state.ui)

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ x: -280, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -280, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="relative z-30"
          >
            <Sidebar />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header />
        <main className="flex-1 overflow-auto">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="h-full"
          >
            <Outlet />
          </motion.div>
        </main>
      </div>

      {/* Command Palette */}
      <AnimatePresence>
        {commandPaletteOpen && (
          <CommandPalette onClose={() => dispatch(closeCommandPalette())} />
        )}
      </AnimatePresence>

      {/* Task Detail Modal */}
      <AnimatePresence>
        {activeTaskId && <TaskDetailModal taskId={activeTaskId} />}
      </AnimatePresence>
    </div>
  )
}
