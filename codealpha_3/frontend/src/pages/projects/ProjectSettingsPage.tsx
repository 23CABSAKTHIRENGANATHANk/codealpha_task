import { useNavigate, useParams, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Save, Trash2, Archive, Loader2, ArrowLeft } from 'lucide-react'
import { useState, useEffect } from 'react'
import { projectsApi } from '@/api'
import toast from 'react-hot-toast'

export default function ProjectSettingsPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const { data: project, isLoading } = useQuery({
    queryKey: ['project', id],
    queryFn: () => projectsApi.getById(id!),
    select: (res) => res.data.data,
    enabled: !!id,
  })

  const [form, setForm] = useState({ title: '', description: '' })

  useEffect(() => {
    if (project) setForm({ title: project.title, description: project.description || '' })
  }, [project])

  const { mutate: updateProject, isPending: updating } = useMutation({
    mutationFn: () => projectsApi.update(id!, form),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['project', id] }); toast.success('Project updated!') },
  })

  const { mutate: deleteProject, isPending: deleting } = useMutation({
    mutationFn: () => projectsApi.delete(id!),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['projects'] }); navigate('/projects'); toast.success('Project deleted') },
  })

  const { mutate: archiveProject } = useMutation({
    mutationFn: () => projectsApi.archive(id!),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['project', id] }); toast.success('Project archived') },
  })

  if (isLoading) return <div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 animate-spin text-indigo-500" /></div>

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <Link to={`/projects/${id}`} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to project
      </Link>
      <h1 className="text-2xl font-bold mb-6">Project Settings</h1>

      <div className="space-y-6">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="bg-card border border-border rounded-xl p-6">
          <h2 className="text-lg font-semibold mb-4">General</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">Project Name</label>
              <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full px-3 py-2.5 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Description</label>
              <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={3} className="w-full px-3 py-2.5 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none" />
            </div>
            <button onClick={() => updateProject()} disabled={updating}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-medium disabled:opacity-50">
              {updating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save
            </button>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="bg-card border border-red-200 dark:border-red-800 rounded-xl p-6">
          <h2 className="text-lg font-semibold mb-2 text-red-600">Danger Zone</h2>
          <p className="text-sm text-muted-foreground mb-4">Irreversible actions — proceed with caution.</p>
          <div className="flex gap-3">
            <button onClick={() => archiveProject()}
              className="flex items-center gap-2 px-4 py-2 border border-border rounded-lg text-sm hover:bg-accent transition-colors">
              <Archive className="w-4 h-4" /> {project?.status === 'active' ? 'Archive' : 'Unarchive'}
            </button>
            <button onClick={() => { if (confirm('This will permanently delete the project and all its tasks. Continue?')) deleteProject() }}
              disabled={deleting}
              className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg text-sm font-medium disabled:opacity-50">
              {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />} Delete Project
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
