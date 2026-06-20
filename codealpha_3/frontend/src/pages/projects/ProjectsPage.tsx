import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { Link, useNavigate } from 'react-router-dom'
import {
  Plus, FolderKanban, Users, CheckCircle2, Clock,
  MoreHorizontal, Archive, Trash2, Loader2, Search
} from 'lucide-react'
import { projectsApi } from '@/api'
import type { Project } from '@/types'
import { cn, timeAgo } from '@/lib/utils'
import toast from 'react-hot-toast'

function ProjectCard({ project }: { project: Project }) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [menuOpen, setMenuOpen] = useState(false)

  const { mutate: archiveProject } = useMutation({
    mutationFn: () => projectsApi.archive(project.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
      toast.success(`Project ${project.status === 'active' ? 'archived' : 'unarchived'}`)
    },
  })

  const { mutate: deleteProject } = useMutation({
    mutationFn: () => projectsApi.delete(project.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
      toast.success('Project deleted')
    },
  })

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      className="bg-card border border-border rounded-xl overflow-hidden hover:shadow-xl hover:shadow-black/5 transition-all duration-300 group"
    >
      {/* Color Banner */}
      <div className="h-2" style={{ backgroundColor: project.color }} />

      <div className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-lg"
              style={{ backgroundColor: project.color }}>
              {project.title[0]}
            </div>
            <div>
              <h3 className="font-semibold text-foreground group-hover:text-indigo-500 transition-colors">
                {project.title}
              </h3>
              <span className={cn('text-xs px-2 py-0.5 rounded-full capitalize', {
                'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400': project.status === 'active',
                'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400': project.status === 'archived',
                'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400': project.status === 'completed',
              })}>
                {project.status}
              </span>
            </div>
          </div>

          {/* Menu */}
          <div className="relative">
            <button onClick={() => setMenuOpen(!menuOpen)}
              className="p-1.5 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-accent transition-all">
              <MoreHorizontal className="w-4 h-4 text-muted-foreground" />
            </button>
            <AnimatePresence>
              {menuOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: -5 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="absolute right-0 top-8 bg-card border border-border rounded-xl shadow-xl z-50 w-40 overflow-hidden"
                  >
                    <button onClick={() => { navigate(`/projects/${project.id}`); setMenuOpen(false) }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-accent transition-colors">
                      <FolderKanban className="w-3.5 h-3.5" /> View Project
                    </button>
                    <button onClick={() => { archiveProject(); setMenuOpen(false) }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-accent transition-colors">
                      <Archive className="w-3.5 h-3.5" />
                      {project.status === 'active' ? 'Archive' : 'Unarchive'}
                    </button>
                    <button
                      onClick={() => { if (confirm('Delete project?')) { deleteProject(); setMenuOpen(false) } }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete
                    </button>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>

        {project.description && (
          <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{project.description}</p>
        )}

        {/* Stats */}
        <div className="flex items-center gap-4 text-xs text-muted-foreground mb-4">
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" /> {project.task_count} tasks
          </span>
          <span className="flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5" /> {project.member_count} members
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" /> {timeAgo(project.updated_at)}
          </span>
        </div>

        {/* Members */}
        <div className="flex items-center justify-between">
          <div className="flex -space-x-2">
            {project.members.slice(0, 4).map((m) => (
              <div key={m.id} title={m.user.full_name}
                className="w-7 h-7 rounded-full border-2 border-background bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center"
              >
                {m.user.avatar ? (
                  <img src={m.user.avatar} alt={m.user.full_name} className="w-full h-full rounded-full object-cover" />
                ) : (
                  <span className="text-white text-[10px] font-bold">{m.user.full_name[0]}</span>
                )}
              </div>
            ))}
            {project.member_count > 4 && (
              <div className="w-7 h-7 rounded-full border-2 border-background bg-muted flex items-center justify-center">
                <span className="text-[10px] font-medium">+{project.member_count - 4}</span>
              </div>
            )}
          </div>
          <Link
            to={`/projects/${project.id}/board`}
            className="text-xs font-medium text-indigo-500 hover:text-indigo-400 transition-colors"
          >
            Open board →
          </Link>
        </div>
      </div>
    </motion.div>
  )
}

export default function ProjectsPage() {
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [creating, setCreating] = useState(false)
  const [newProject, setNewProject] = useState({ title: '', description: '', color: '#6366f1' })
  const queryClient = useQueryClient()

  const { data: projects, isLoading } = useQuery({
    queryKey: ['projects', search],
    queryFn: () => projectsApi.list({ search }),
    select: (res) => res.data.data,
  })

  const { mutate: createProject } = useMutation({
    mutationFn: () => projectsApi.create(newProject),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
      toast.success('Project created! 🎉')
      setShowForm(false)
      setNewProject({ title: '', description: '', color: '#6366f1' })
    },
    onMutate: () => setCreating(true),
    onSettled: () => setCreating(false),
  })

  const PRESET_COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#ef4444', '#f59e0b', '#10b981', '#06b6d4', '#3b82f6']

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Projects</h1>
          <p className="text-muted-foreground text-sm mt-0.5">Manage all your projects</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-medium transition-colors shadow-lg shadow-indigo-500/25"
        >
          <Plus className="w-4 h-4" /> New Project
        </motion.button>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search projects..."
          className="w-full pl-10 pr-4 py-2.5 bg-card border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      {/* Projects Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
        </div>
      ) : projects?.length ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {projects.map((project) => <ProjectCard key={project.id} project={project} />)}
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center h-64 text-center"
        >
          <FolderKanban className="w-16 h-16 text-muted-foreground/30 mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-1">No projects yet</h3>
          <p className="text-muted-foreground text-sm mb-4">Create your first project to get started</p>
          <button onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm">
            <Plus className="w-4 h-4" /> Create Project
          </button>
        </motion.div>
      )}

      {/* Create Project Modal */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={(e) => { if (e.target === e.currentTarget) setShowForm(false) }}
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-md p-6"
            >
              <h2 className="text-xl font-bold mb-4">New Project</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1.5">Project Name *</label>
                  <input value={newProject.title} onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
                    placeholder="My awesome project"
                    className="w-full px-3 py-2.5 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Description</label>
                  <textarea value={newProject.description} onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                    placeholder="What's this project about?"
                    rows={3}
                    className="w-full px-3 py-2.5 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Color</label>
                  <div className="flex gap-2 flex-wrap">
                    {PRESET_COLORS.map((c) => (
                      <button key={c} onClick={() => setNewProject({ ...newProject, color: c })}
                        className={cn('w-7 h-7 rounded-full transition-transform', newProject.color === c ? 'ring-2 ring-offset-2 ring-indigo-500 scale-110' : 'hover:scale-105')}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>
                <div className="flex gap-3 pt-2">
                  <button onClick={() => setShowForm(false)}
                    className="flex-1 px-4 py-2.5 border border-border rounded-lg text-sm hover:bg-accent transition-colors">
                    Cancel
                  </button>
                  <button
                    onClick={() => createProject()}
                    disabled={!newProject.title.trim() || creating}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-medium disabled:opacity-50"
                  >
                    {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Create Project'}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
