import apiClient from './client'

import type {
  ApiResponse,
  PaginatedData,
  Task,
  TaskStatus,
  TaskPriority,
} from '../types/api'

export interface TaskFilters {
  search?: string
  status?: TaskStatus
  priority?: TaskPriority
  page?: number
  per_page?: number
}

export interface CreateTaskData {
  title: string
  description: string
  priority: TaskPriority
  due_date: string
  assigned_to: number
}

export type UpdateTaskData = Partial<CreateTaskData>

export type AllowedTaskStatus =
  | 'IN_PROGRESS'
  | 'DONE'

// Retrieve all accessible tasks
export async function getTasks(
  filters: TaskFilters = {}
): Promise<PaginatedData<Task>> {
  const response = await apiClient.get<
    ApiResponse<PaginatedData<Task>>
  >('/api/v1/tasks', {
    params: filters,
  })

  return response.data.data
}

// Retrieve tasks belonging to a project
export async function getProjectTasks(
  projectId: number,
  filters: TaskFilters = {}
): Promise<PaginatedData<Task>> {
  const response = await apiClient.get<
    ApiResponse<PaginatedData<Task>>
  >(`/api/v1/projects/${projectId}/tasks`, {
    params: filters,
  })

  return response.data.data
}

// Retrieve a single task
export async function getTask(
  taskId: number
): Promise<Task> {
  const response = await apiClient.get<
    ApiResponse<Task>
  >(`/api/v1/tasks/${taskId}`)

  return response.data.data
}

// Create a new task under a project
export async function createTask(
  projectId: number,
  data: CreateTaskData
): Promise<Task> {
  const response = await apiClient.post<
    ApiResponse<Task>
  >(
    `/api/v1/projects/${projectId}/tasks`,
    data
  )

  return response.data.data
}

// Update an existing task
export async function updateTask(
  taskId: number,
  data: UpdateTaskData
): Promise<Task> {
  const response = await apiClient.patch<
    ApiResponse<Task>
  >(`/api/v1/tasks/${taskId}`, data)

  return response.data.data
}

// Update task status
export async function updateTaskStatus(
  taskId: number,
  status: AllowedTaskStatus
): Promise<Task> {
  const response = await apiClient.patch<
    ApiResponse<Task>
  >(`/api/v1/tasks/${taskId}/status`, {
    status,
  })

  return response.data.data
}

// Close an overdue task
export async function closeTask(
  taskId: number
): Promise<Task> {
  const response = await apiClient.patch<
    ApiResponse<Task>
  >(`/api/v1/tasks/${taskId}/close`)

  return response.data.data
}