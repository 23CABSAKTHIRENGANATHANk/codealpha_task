import { motion } from 'framer-motion'
import type { Variants } from 'framer-motion'
import { useSelector } from 'react-redux'
import { useQuery } from '@tanstack/react-query'
import {
  FolderKanban, CheckCircle2, Clock, AlertTriangle,
  Users, TrendingUp, Activity, ArrowUpRight, Loader2
} from 'lucide-react'
import { Link } from 'react-router-dom'
import type { RootState } from '@/store'
import { projectsApi, activityApi } from '@/api'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { timeAgo, formatDate } from '@/lib/utils'
import type { ActivityLog } from '@/types'

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } }
}

const cardVariant: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { type: 'spring' as const, damping: 20, stiffness: 200 } }
}

interface StatCardProps {
  icon: React.ElementType
  label: string
  value: number | string
  color: string
  trend?: string
}

function StatCard({ icon: Icon, label, value, color, trend }: StatCardProps) {
  return (
    <motion.div variants={cardVariant}
      className="bg-card border border-border rounded-xl p-5 hover:shadow-lg hover:shadow-black/5 transition-all duration-300 group"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted-foreground font-medium">{label}</p>
          <p className="text-3xl font-bold mt-1 text-foreground">{value}</p>
          {trend && (
            <p className="text-xs text-emerald-500 flex items-center gap-1 mt-1">
              <TrendingUp className="w-3 h-3" /> {trend}
            </p>
          )}
        </div>
        <div className={`w-10 h-10 rounded-lg ${color} flex items-center justify-center group-hover:scale-110 transition-transform`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
      </div>
    </motion.div>
  )
}

// Sample chart data (would come from API in production)
const chartData = [
  { name: 'Mon', created: 4, completed: 2 },
  { name: 'Tue', created: 7, completed: 5 },
  { name: 'Wed', created: 3, completed: 6 },
  { name: 'Thu', created: 9, completed: 4 },
  { name: 'Fri', created: 6, completed: 8 },
  { name: 'Sat', created: 2, completed: 3 },
  { name: 'Sun', created: 5, completed: 7 },
]

const PIE_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444']

export default function DashboardPage() {
  const { user } = useSelector((state: RootState) => state.auth)

  const { data: statsData, isLoading: statsLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: () => projectsApi.getStats(),
    select: (res) => res.data.data,
  })

  const { data: projectsData, isLoading: projectsLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: () => projectsApi.list(),
    select: (res) => res.data.data?.slice(0, 5),
  })

  const { data: activityData } = useQuery({
    queryKey: ['activity'],
    queryFn: () => activityApi.list(),
    select: (res) => res.data.data?.slice(0, 8),
  })

  const stats = statsData
  const completionRate = stats ? Math.round((stats.completed_tasks / (stats.total_tasks || 1)) * 100) : 0
  const pieData = stats ? [
    { name: 'Done', value: stats.completed_tasks },
    { name: 'In Progress', value: stats.in_progress_tasks },
    { name: 'Pending', value: stats.pending_tasks - stats.in_progress_tasks },
    { name: 'Overdue', value: stats.overdue_tasks },
  ] : []

  const statCards = stats ? [
    { icon: FolderKanban, label: 'Total Projects', value: stats.total_projects, color: 'bg-indigo-500', trend: '+12% this month' },
    { icon: CheckCircle2, label: 'Completed Tasks', value: stats.completed_tasks, color: 'bg-emerald-500', trend: '+8% vs last week' },
    { icon: Clock, label: 'In Progress', value: stats.in_progress_tasks, color: 'bg-amber-500' },
    { icon: Users, label: 'Active Members', value: stats.active_members, color: 'bg-purple-500' },
  ] : []

  if (statsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
      </div>
    )
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Welcome Banner */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-6 text-white"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-32 translate-x-32" />
        <div className="absolute bottom-0 right-16 w-32 h-32 bg-white/10 rounded-full translate-y-16" />
        <div className="relative z-10">
          <h2 className="text-2xl font-bold mb-1">
            Good morning, {user?.first_name}! 👋
          </h2>
          <p className="text-indigo-200 text-sm">
            You have {stats?.pending_tasks || 0} pending tasks and {stats?.total_projects || 0} active projects.
          </p>
          {stats && (
            <div className="mt-4 flex items-center gap-3">
              <div className="flex-1 bg-white/20 rounded-full h-2">
                <div
                  className="bg-white rounded-full h-2 transition-all duration-1000"
                  style={{ width: `${completionRate}%` }}
                />
              </div>
              <span className="text-sm font-medium">{completionRate}% complete</span>
            </div>
          )}
        </div>
      </motion.div>

      {/* Stat Cards */}
      <motion.div
        variants={stagger}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {statCards.map((card) => (
          <StatCard key={card.label} {...card} />
        ))}
      </motion.div>

      {/* Charts + Projects */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Area Chart */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2 bg-card border border-border rounded-xl p-5"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-foreground">Task Activity</h3>
              <p className="text-xs text-muted-foreground">Created vs completed this week</p>
            </div>
            <Activity className="w-4 h-4 text-muted-foreground" />
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="created" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="completed" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke="transparent" />
              <YAxis tick={{ fontSize: 12 }} stroke="transparent" />
              <Tooltip
                contentStyle={{
                  background: 'hsl(222.2 84% 4.9%)',
                  border: '1px solid hsl(217.2 32.6% 17.5%)',
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
              />
              <Area type="monotone" dataKey="created" stroke="#6366f1" fill="url(#created)" strokeWidth={2} />
              <Area type="monotone" dataKey="completed" stroke="#10b981" fill="url(#completed)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Pie Chart */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-card border border-border rounded-xl p-5"
        >
          <h3 className="font-semibold text-foreground mb-1">Task Distribution</h3>
          <p className="text-xs text-muted-foreground mb-4">By status</p>
          <div className="flex items-center justify-center">
            <PieChart width={160} height={160}>
              <Pie data={pieData} cx={75} cy={75} innerRadius={50} outerRadius={75} dataKey="value">
                {pieData.map((_, index) => (
                  <Cell key={index} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                ))}
              </Pie>
            </PieChart>
          </div>
          <div className="space-y-2 mt-2">
            {pieData.map((entry, i) => (
              <div key={entry.name} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-sm" style={{ background: PIE_COLORS[i] }} />
                  <span className="text-muted-foreground">{entry.name}</span>
                </div>
                <span className="font-medium">{entry.value}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Recent Projects + Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Projects */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-card border border-border rounded-xl p-5"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-foreground">Recent Projects</h3>
            <Link to="/projects" className="text-xs text-indigo-500 hover:text-indigo-400 flex items-center gap-1">
              View all <ArrowUpRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="space-y-3">
            {projectsLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-12 skeleton rounded-lg" />
              ))
            ) : projectsData?.length ? (
              projectsData.map((project) => (
                <Link
                  key={project.id}
                  to={`/projects/${project.id}/board`}
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-accent transition-colors group"
                >
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm font-bold shrink-0"
                    style={{ backgroundColor: project.color }}>
                    {project.title[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate group-hover:text-indigo-500 transition-colors">
                      {project.title}
                    </p>
                    <p className="text-xs text-muted-foreground">{project.task_count} tasks · {project.member_count} members</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    project.status === 'active' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' :
                    project.status === 'archived' ? 'bg-slate-100 text-slate-600 dark:bg-slate-800' :
                    'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                  } capitalize`}>
                    {project.status}
                  </span>
                </Link>
              ))
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <FolderKanban className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No projects yet</p>
                <Link to="/projects" className="text-xs text-indigo-500 hover:underline mt-1 block">
                  Create your first project
                </Link>
              </div>
            )}
          </div>
        </motion.div>

        {/* Activity Feed */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-card border border-border rounded-xl p-5"
        >
          <h3 className="font-semibold text-foreground mb-4">Recent Activity</h3>
          <div className="space-y-3">
            {activityData?.map((log: ActivityLog, i: number) => (
              <motion.div
                key={log.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-start gap-3"
              >
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-white text-[10px] font-bold">
                    {log.actor?.full_name?.[0] || '?'}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-foreground leading-relaxed">{log.description}</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">{timeAgo(log.created_at)}</p>
                </div>
              </motion.div>
            )) || (
              <div className="text-center py-8 text-muted-foreground">
                <Activity className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No recent activity</p>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
