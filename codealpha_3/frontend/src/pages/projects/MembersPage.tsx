import { useParams, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Loader2, UserPlus, ArrowLeft, Crown, Shield, User, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { projectsApi } from '@/api'
import { useSelector } from 'react-redux'
import type { RootState } from '@/store'
import toast from 'react-hot-toast'

const ROLE_ICONS: Record<string, React.ElementType> = { admin: Crown, manager: Shield, member: User }
const ROLE_COLORS: Record<string, string> = {
  admin: 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/30 dark:text-yellow-400',
  manager: 'text-blue-600 bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400',
  member: 'text-slate-600 bg-slate-100 dark:bg-slate-800 dark:text-slate-300',
}

export default function MembersPage() {
  const { id } = useParams<{ id: string }>()
  const queryClient = useQueryClient()
  const { user: currentUser } = useSelector((state: RootState) => state.auth)
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState('member')
  const [showInvite, setShowInvite] = useState(false)

  const { data: members, isLoading } = useQuery({
    queryKey: ['project-members', id],
    queryFn: () => projectsApi.getMembers(id!),
    select: (res: { data?: { data?: unknown[] } }) => res.data?.data,
    enabled: !!id,
  })

  const { mutate: inviteMember, isPending: inviting } = useMutation({
    mutationFn: () => projectsApi.inviteMember(id!, inviteEmail, inviteRole),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project-members', id] })
      toast.success('Member invited!')
      setInviteEmail('')
      setShowInvite(false)
    },
    onError: () => toast.error('Failed to invite member'),
  })

  const { mutate: removeMember } = useMutation({
    mutationFn: (userId: string) => projectsApi.removeMember(id!, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project-members', id] })
      toast.success('Member removed')
    },
  })

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <Link to={`/projects/${id}`} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to project
      </Link>

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Members</h1>
          <p className="text-muted-foreground text-sm mt-0.5">{(members as unknown[])?.length || 0} members in this project</p>
        </div>
        <button onClick={() => setShowInvite(!showInvite)}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-medium transition-colors">
          <UserPlus className="w-4 h-4" /> Invite
        </button>
      </div>

      {showInvite && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
          className="bg-card border border-border rounded-xl p-4 mb-4">
          <div className="flex gap-3">
            <input value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="email@company.com"
              className="flex-1 px-3 py-2 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            <select value={inviteRole} onChange={(e) => setInviteRole(e.target.value)}
              className="px-3 py-2 bg-background border border-border rounded-lg text-sm focus:outline-none">
              <option value="member">Member</option>
              <option value="manager">Manager</option>
            </select>
            <button onClick={() => inviteMember()} disabled={!inviteEmail.trim() || inviting}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm disabled:opacity-50 flex items-center gap-2">
              {inviting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Invite'}
            </button>
          </div>
        </motion.div>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center h-32"><Loader2 className="w-6 h-6 animate-spin text-indigo-500" /></div>
      ) : (
        <div className="space-y-2">
          {(members as Array<{ id: string; user: { id: string; full_name: string; email: string; avatar: string | null; is_online: boolean }; role: string; joined_at: string }>)?.map((member, i) => {
            const RoleIcon = ROLE_ICONS[member.role] || User
            return (
              <motion.div key={member.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                className="flex items-center gap-4 p-4 bg-card border border-border rounded-xl group"
              >
                <div className="relative">
                  {member.user.avatar ? (
                    <img src={member.user.avatar} alt={member.user.full_name} className="w-10 h-10 rounded-full object-cover" />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                      <span className="text-white font-bold">{member.user.full_name[0]}</span>
                    </div>
                  )}
                  {member.user.is_online && (
                    <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-background" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-foreground">{member.user.full_name}</p>
                    {member.user.id === currentUser?.id && (
                      <span className="text-xs text-muted-foreground">(you)</span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">{member.user.email}</p>
                </div>

                <span className={`flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium capitalize ${ROLE_COLORS[member.role]}`}>
                  <RoleIcon className="w-3 h-3" /> {member.role}
                </span>

                {member.user.id !== currentUser?.id && (
                  <button onClick={() => { if (confirm('Remove member?')) removeMember(member.user.id) }}
                    className="p-1.5 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all">
                    <Trash2 className="w-3.5 h-3.5 text-red-400" />
                  </button>
                )}
              </motion.div>
            )
          })}
        </div>
      )}
    </div>
  )
}
