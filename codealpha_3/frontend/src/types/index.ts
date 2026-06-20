// TypeScript interfaces for TaskFlow Pro

export type UserRole = 'admin' | 'manager' | 'member';
export type ProjectStatus = 'active' | 'archived' | 'completed';
export type TaskPriority = 'low' | 'medium' | 'high' | 'critical';
export type TaskStatus = 'todo' | 'in_progress' | 'review' | 'done';
export type MemberRole = 'admin' | 'manager' | 'member';
export type NotificationType =
  | 'task_assigned' | 'task_updated' | 'task_completed'
  | 'new_comment' | 'comment_reply' | 'mention'
  | 'project_invitation' | 'deadline_reminder'
  | 'project_update' | 'member_added' | 'member_removed';

export interface User {
  id: string;
  email: string;
  username: string;
  first_name: string;
  last_name: string;
  full_name: string;
  avatar: string | null;
  bio: string | null;
  job_title: string | null;
  role: UserRole;
  is_online: boolean;
  last_seen: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProjectMember {
  id: string;
  user: User;
  role: MemberRole;
  invited_by: User | null;
  joined_at: string;
}

export interface Project {
  id: string;
  title: string;
  description: string | null;
  owner: User;
  status: ProjectStatus;
  color: string;
  icon: string;
  members: ProjectMember[];
  member_count: number;
  task_count: number;
  created_at: string;
  updated_at: string;
}

export interface Attachment {
  id: string;
  file_url: string;
  file_name: string;
  file_type: 'image' | 'pdf' | 'document' | 'archive' | 'other';
  file_size: number;
  uploaded_by: User;
  created_at: string;
}

export interface Task {
  id: string;
  column: string;
  project: string;
  title: string;
  description: string | null;
  priority: TaskPriority;
  status: TaskStatus;
  assignee: User | null;
  created_by: User | null;
  due_date: string | null;
  order: number;
  labels: string[];
  tags: string[];
  attachments: Attachment[];
  comment_count: number;
  attachment_count: number;
  created_at: string;
  updated_at: string;
}

export interface Comment {
  id: string;
  task: string;
  author: User;
  content: string;
  parent: string | null;
  mentions: User[];
  replies: Comment[];
  reply_count: number;
  created_at: string;
  updated_at: string;
}

export interface Column {
  id: string;
  title: string;
  order: number;
  color: string;
  tasks: Task[];
  task_count: number;
  created_at: string;
}

export interface Board {
  id: string;
  project: string;
  columns: Column[];
  created_at: string;
}

export interface Notification {
  id: string;
  sender: User | null;
  notification_type: NotificationType;
  title: string;
  message: string;
  data: Record<string, unknown>;
  is_read: boolean;
  created_at: string;
}

export interface ActivityLog {
  id: string;
  action: string;
  description: string;
  actor: User | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface DashboardStats {
  total_projects: number;
  total_tasks: number;
  completed_tasks: number;
  pending_tasks: number;
  in_progress_tasks: number;
  overdue_tasks: number;
  active_members: number;
}

// Auth types
export interface AuthTokens {
  access: string;
  refresh: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  username: string;
  first_name: string;
  last_name: string;
  password: string;
  password_confirm: string;
}

// API response wrappers
export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: Record<string, string[]> | null;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  total_pages: number;
  current_page: number;
  results: T[];
}
