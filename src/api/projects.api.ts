import apiClient from './client'

import type {
  ApiResponse,
  PaginatedData,
  Project,
} from '../types/api'

export interface ProjectFilters {
  search?: string
  page?: number
  per_page?: number
}

export interface CreateProjectData {
  name: string
  description?: string | null
}

export interface UpdateProjectData {
  name?: string
  description?: string | null
}

// Retrieve paginated projects
export async function getProjects(
  filters: ProjectFilters = {}
): Promise<PaginatedData<Project>> {
  const response = await apiClient.get<
    ApiResponse<PaginatedData<Project>>
  >('/api/v1/projects', {
    params: filters,
  })

  return response.data.data
}

// Retrieve a single project
export async function getProject(
  projectId: number
): Promise<Project> {
  const response = await apiClient.get<
    ApiResponse<Project>
  >(`/api/v1/projects/${projectId}`)

  return response.data.data
}

// Create a new project
export async function createProject(
  data: CreateProjectData
): Promise<Project> {
  const response = await apiClient.post<
    ApiResponse<Project>
  >('/api/v1/projects', data)

  return response.data.data
}

// Update an existing project
export async function updateProject(
  projectId: number,
  data: UpdateProjectData
): Promise<Project> {
  const response = await apiClient.patch<
    ApiResponse<Project>
  >(`/api/v1/projects/${projectId}`, data)

  return response.data.data
}

// Delete an existing project
export async function deleteProject(
  projectId: number
): Promise<void> {
  await apiClient.delete(
    `/api/v1/projects/${projectId}`
  )
}