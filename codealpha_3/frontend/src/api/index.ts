import api from './axios';
import type {
  LoginCredentials, RegisterData, User,
  Project, Board, Task, Comment,
  Notification, ActivityLog, DashboardStats,
  ApiResponse, PaginatedResponse
} from '@/types';

// ── AUTH ────────────────────────────────────────────────
export const authApi = {
  register: (data: RegisterData) =>
    api.post<ApiResponse<{ user: User; access: string; refresh: string }>>('/auth/register/', data),

  login: (data: LoginCredentials) =>
    api.post<ApiResponse<{ user: User; access: string; refresh: string }>>('/auth/login/', data),

  logout: (refresh: string) =>
    api.post('/auth/logout/', { refresh }),

  me: () =>
    api.get<ApiResponse<User>>('/auth/me/'),

  forgotPassword: (email: string) =>
    api.post('/auth/forgot-password/', { email }),

  resetPassword: (token: string, password: string, password_confirm: string) =>
    api.post('/auth/reset-password/', { token, password, password_confirm }),

  changePassword: (old_password: string, new_password: string, new_password_confirm: string) =>
    api.post('/auth/change-password/', { old_password, new_password, new_password_confirm }),
};

// ── USERS ────────────────────────────────────────────────
export const usersApi = {
  list: (search?: string) =>
    api.get<ApiResponse<User[]>>('/users/', { params: { search } }),

  getById: (id: string) =>
    api.get<ApiResponse<User>>(`/users/${id}/`),

  updateProfile: (data: Partial<User>) =>
    api.patch<ApiResponse<User>>('/users/profile/update/', data),

  uploadAvatar: (file: File) => {
    const form = new FormData();
    form.append('avatar', file);
    return api.post<ApiResponse<{ avatar: string }>>('/users/avatar/upload/', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

// ── PROJECTS ────────────────────────────────────────────────
export const projectsApi = {
  list: (params?: { search?: string; ordering?: string }) =>
    api.get<ApiResponse<Project[]>>('/projects/', { params }),

  create: (data: { title: string; description?: string; color?: string; icon?: string }) =>
    api.post<ApiResponse<Project>>('/projects/', data),

  getById: (id: string) =>
    api.get<ApiResponse<Project>>(`/projects/${id}/`),

  update: (id: string, data: Partial<Project>) =>
    api.patch<ApiResponse<Project>>(`/projects/${id}/`, data),

  delete: (id: string) =>
    api.delete(`/projects/${id}/`),

  archive: (id: string) =>
    api.post(`/projects/${id}/archive/`),

  getMembers: (id: string) =>
    api.get(`/projects/${id}/members/`),

  inviteMember: (id: string, email: string, role: string) =>
    api.post(`/projects/${id}/members/`, { email, role }),

  removeMember: (projectId: string, userId: string) =>
    api.delete(`/projects/${projectId}/members/${userId}/`),

  getActivity: (id: string) =>
    api.get<ApiResponse<ActivityLog[]>>(`/projects/${id}/activity/`),

  getStats: () =>
    api.get<ApiResponse<DashboardStats>>('/projects/stats/'),
};

// ── BOARD & TASKS ────────────────────────────────────────────────
export const boardApi = {
  getBoard: (projectId: string) =>
    api.get<ApiResponse<Board>>(`/tasks/board/${projectId}/`),

  createColumn: (boardId: string, data: { title: string; color?: string }) =>
    api.post(`/tasks/board/${boardId}/columns/`, data),

  reorderColumns: (boardId: string, columns: { id: string; order: number }[]) =>
    api.put(`/tasks/board/${boardId}/columns/reorder/`, { columns }),

  updateColumn: (id: string, data: Partial<{ title: string; color: string }>) =>
    api.patch(`/tasks/columns/${id}/`, data),

  deleteColumn: (id: string) =>
    api.delete(`/tasks/columns/${id}/`),
};

export const tasksApi = {
  list: (params?: Record<string, string | number>) =>
    api.get<ApiResponse<Task[]>>('/tasks/', { params }),

  create: (data: Partial<Task> & { project: string }) =>
    api.post<ApiResponse<Task>>('/tasks/', data),

  getById: (id: string) =>
    api.get<ApiResponse<Task>>(`/tasks/${id}/`),

  update: (id: string, data: Partial<Task>) =>
    api.patch<ApiResponse<Task>>(`/tasks/${id}/`, data),

  delete: (id: string) =>
    api.delete(`/tasks/${id}/`),

  move: (id: string, column_id: string, order: number) =>
    api.put<ApiResponse<Task>>(`/tasks/${id}/move/`, { column_id, order }),

  duplicate: (id: string) =>
    api.post<ApiResponse<Task>>(`/tasks/${id}/duplicate/`),

  uploadAttachment: (taskId: string, file: File) => {
    const form = new FormData();
    form.append('file', file);
    return api.post(`/tasks/${taskId}/attachments/`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  deleteAttachment: (id: string) =>
    api.delete(`/tasks/attachments/${id}/`),
};

// ── COMMENTS ────────────────────────────────────────────────
export const commentsApi = {
  list: (taskId: string) =>
    api.get<ApiResponse<Comment[]>>(`/comments/tasks/${taskId}/comments/`),

  create: (taskId: string, data: { content: string; parent?: string; mention_ids?: string[] }) =>
    api.post<ApiResponse<Comment>>(`/comments/tasks/${taskId}/comments/`, data),

  update: (id: string, content: string) =>
    api.patch<ApiResponse<Comment>>(`/comments/${id}/`, { content }),

  delete: (id: string) =>
    api.delete(`/comments/${id}/`),
};

// ── NOTIFICATIONS ────────────────────────────────────────────────
export const notificationsApi = {
  list: (page?: number) =>
    api.get<PaginatedResponse<Notification>>('/notifications/', { params: { page } }),

  markRead: (id: string) =>
    api.put(`/notifications/${id}/read/`),

  markAllRead: () =>
    api.put('/notifications/mark-all-read/'),

  delete: (id: string) =>
    api.delete(`/notifications/${id}/`),
};

// ── ACTIVITY ────────────────────────────────────────────────
export const activityApi = {
  list: () =>
    api.get<ApiResponse<ActivityLog[]>>('/activity/'),
};
