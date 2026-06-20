import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { formatDistanceToNow, format } from 'date-fns'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | Date, pattern = 'MMM d, yyyy') {
  return format(new Date(date), pattern)
}

export function timeAgo(date: string | Date) {
  return formatDistanceToNow(new Date(date), { addSuffix: true })
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

export const PRIORITY_COLORS: Record<string, string> = {
  low: 'text-green-600 bg-green-100 dark:bg-green-900/30 dark:text-green-400',
  medium: 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/30 dark:text-yellow-400',
  high: 'text-orange-600 bg-orange-100 dark:bg-orange-900/30 dark:text-orange-400',
  critical: 'text-red-600 bg-red-100 dark:bg-red-900/30 dark:text-red-400',
}

export const STATUS_COLORS: Record<string, string> = {
  todo: 'text-slate-600 bg-slate-100 dark:bg-slate-800 dark:text-slate-300',
  in_progress: 'text-blue-600 bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400',
  review: 'text-amber-600 bg-amber-100 dark:bg-amber-900/30 dark:text-amber-400',
  done: 'text-emerald-600 bg-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-400',
}

export const PRIORITY_ICONS: Record<string, string> = {
  low: '↓',
  medium: '→',
  high: '↑',
  critical: '⚡',
}
