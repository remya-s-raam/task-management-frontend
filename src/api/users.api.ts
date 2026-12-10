import apiClient from './client'

import type {
  ApiResponse,
  PaginatedData,
  User,
} from '../types/api'

export interface UserFilters {
  search?: string
  page?: number
  per_page?: number
}

// Retrieve assignable users (Admin only)
export async function getUsers(
  filters: UserFilters = {}
): Promise<PaginatedData<User>> {
  const response = await apiClient.get<
    ApiResponse<PaginatedData<User>>
  >('/api/v1/users', {
    params: filters,
  })

  return response.data.data
}