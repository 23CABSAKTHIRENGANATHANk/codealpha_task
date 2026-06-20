import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useSelector } from 'react-redux'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Loader2 } from 'lucide-react'
import { commentsApi } from '@/api'
import type { Comment } from '@/types'
import type { RootState } from '@/store'
import { timeAgo } from '@/lib/utils'

interface Props { taskId: string }

function CommentItem({ comment }: { comment: Comment }) {
  const [replying, setReplying] = useState(false)
  const [replyText, setReplyText] = useState('')
  const queryClient = useQueryClient()

  const { mutate: createReply, isPending } = useMutation({
    mutationFn: () => commentsApi.create(comment.task, { content: replyText, parent: comment.id }),
    onSuccess: () => {
      setReplyText('')
      setReplying(false)
      queryClient.invalidateQueries({ queryKey: ['comments', comment.task] })
    },
  })

  return (
    <div className="space-y-2">
      <div className="flex gap-2.5">
        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shrink-0 mt-0.5">
          <span className="text-white text-xs font-bold">{comment.author.full_name[0]}</span>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm font-medium">{comment.author.full_name}</span>
            <span className="text-xs text-muted-foreground">{timeAgo(comment.created_at)}</span>
          </div>
          <div className="text-sm text-foreground bg-muted/40 rounded-xl rounded-tl-sm px-3 py-2">
            {comment.content}
          </div>
          <button
            onClick={() => setReplying(!replying)}
            className="text-xs text-muted-foreground hover:text-foreground mt-1 transition-colors"
          >
            Reply
          </button>

          {/* Replies */}
          {comment.replies?.map((reply) => (
            <div key={reply.id} className="flex gap-2 mt-2 ml-4">
              <div className="w-5 h-5 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shrink-0 mt-0.5">
                <span className="text-white text-[9px] font-bold">{reply.author.full_name[0]}</span>
              </div>
              <div>
                <div className="flex items-center gap-1.5 mb-0.5">
                  <span className="text-xs font-medium">{reply.author.full_name}</span>
                  <span className="text-[10px] text-muted-foreground">{timeAgo(reply.created_at)}</span>
                </div>
                <div className="text-xs text-foreground bg-muted/40 rounded-lg px-2.5 py-1.5">{reply.content}</div>
              </div>
            </div>
          ))}

          {/* Reply form */}
          <AnimatePresence>
            {replying && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                className="flex gap-2 mt-2 ml-4"
              >
                <input
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Write a reply..."
                  onKeyDown={(e) => { if (e.key === 'Enter' && replyText.trim()) createReply() }}
                  className="flex-1 text-xs px-3 py-1.5 bg-background border border-border rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
                <button onClick={() => createReply()} disabled={!replyText.trim() || isPending}
                  className="p-1.5 bg-indigo-600 text-white rounded-lg disabled:opacity-50">
                  {isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : <Send className="w-3 h-3" />}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}

export default function CommentThread({ taskId }: Props) {
  const { user } = useSelector((state: RootState) => state.auth)
  const queryClient = useQueryClient()
  const [text, setText] = useState('')

  const { data: comments, isLoading } = useQuery({
    queryKey: ['comments', taskId],
    queryFn: () => commentsApi.list(taskId),
    select: (res) => res.data.data,
  })

  const { mutate: createComment, isPending } = useMutation({
    mutationFn: () => commentsApi.create(taskId, { content: text }),
    onSuccess: () => {
      setText('')
      queryClient.invalidateQueries({ queryKey: ['comments', taskId] })
    },
  })

  return (
    <div className="space-y-4">
      {isLoading ? (
        <div className="flex items-center gap-2 text-muted-foreground text-sm">
          <Loader2 className="w-3.5 h-3.5 animate-spin" /> Loading comments...
        </div>
      ) : (
        <div className="space-y-4">
          {comments?.map((c: Comment) => <CommentItem key={c.id} comment={c} />)}
          {(!comments || comments.length === 0) && (
            <p className="text-sm text-muted-foreground italic">No comments yet. Start the conversation!</p>
          )}
        </div>
      )}

      {/* New comment */}
      <div className="flex gap-2.5 mt-4">
        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shrink-0 mt-0.5">
          <span className="text-white text-xs font-bold">{user?.full_name?.[0]}</span>
        </div>
        <div className="flex-1 flex gap-2">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Add a comment..."
            onKeyDown={(e) => { if (e.key === 'Enter' && text.trim()) createComment() }}
            className="flex-1 text-sm px-3 py-2 bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            onClick={() => createComment()}
            disabled={!text.trim() || isPending}
            className="p-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl transition-colors disabled:opacity-50"
          >
            {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  )
}
