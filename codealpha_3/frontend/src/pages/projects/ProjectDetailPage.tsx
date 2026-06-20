import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Loader2, Kanban, Users, Settings, Activity, ArrowLeft } from 'lucide-react'
import { projectsApi } from '@/api'

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>()

  const { data: project, isLoading } = useQuery({
    queryKey: ['project', id],
    queryFn: () => projectsApi.getById(id!),
    select: (res) => res.data.data,
    enabled: !!id,
  })

  if (isLoading) return <div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 animate-spin text-indigo-500" /></div>
  if (!project) return <div className="p-6 text-muted-foreground">Project not found</div>

  const links = [
    { to: `/projects/${id}/board`, icon: Kanban, label: 'Kanban Board', desc: 'Manage tasks visually' },
    { to: `/projects/${id}/members`, icon: Users, label: 'Members', desc: `${project.member_count} members` },
    { to: `/projects/${id}/settings`, icon: Settings, label: 'Settings', desc: 'Project configuration' },
  ]

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <Link to="/projects" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to projects
      </Link>

      <div className="flex items-center gap-4 mb-8">
        <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-white text-2xl font-bold shadow-lg"
          style={{ backgroundColor: project.color }}>
          {project.title[0]}
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">{project.title}</h1>
          {project.description && <p className="text-muted-foreground text-sm mt-0.5">{project.description}</p>}
          <div className="flex items-center gap-3 mt-1.5 text-xs text-muted-foreground">
            <span className={`px-2 py-0.5 rounded-full capitalize ${
              project.status === 'active' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-slate-100 text-slate-600'
            }`}>{project.status}</span>
            <span>{project.task_count} tasks</span>
            <span>{project.member_count} members</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {links.map(({ to, icon: Icon, label, desc }) => (
          <motion.div key={to} whileHover={{ y: -3 }} whileTap={{ scale: 0.98 }}>
            <Link to={to} className="block bg-card border border-border rounded-xl p-5 hover:shadow-lg transition-all group">
              <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center mb-3 group-hover:bg-indigo-500 transition-colors">
                <Icon className="w-5 h-5 text-indigo-600 dark:text-indigo-400 group-hover:text-white transition-colors" />
              </div>
              <h3 className="font-semibold text-foreground mb-0.5">{label}</h3>
              <p className="text-sm text-muted-foreground">{desc}</p>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
