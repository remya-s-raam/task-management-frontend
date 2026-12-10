export interface ApiResponse<T> {
  success: true
  message: string
  data: T
}

export interface ApiErrorResponse {
  success: false
  message: string
  errors?: Record<string, string[]>
}

export interface Pagination {
  current_page: number
  per_page: number
  total: number
  last_page: number
}

export interface PaginatedData<T> {
  items: T[]
  pagination: Pagination
}

export type UserRole = 'ADMIN' | 'USER'

export type TaskStatus =
  | 'PENDING'
  | 'IN_PROGRESS'
  | 'DONE'
  | 'OVERDUE'
  | 'CLOSED'

export type TaskPriority =
  | 'LOW'
  | 'MEDIUM'
  | 'HIGH'

export interface User {
  id: number
  name: string
  email: string
  role: UserRole
  created_at: string
}

export interface UserSummary {
  id: number
  name: string
}

export interface Project {
  id: number
  name: string
  description: string | null
  creator: UserSummary
  tasks_count: number
  created_at: string
  updated_at: string
}

export interface Task {
  id: number
  project_id: number
  title: string
  description: string | null
  status: TaskStatus
  priority: TaskPriority
  due_date: string
  assigned_to: number
  is_past_due: boolean

  project: {
    id: number
    name: string
  }

  assignee: UserSummary
  creator: UserSummary
  created_at: string
  updated_at: string
}