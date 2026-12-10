import apiClient from './client'
import type { ApiResponse } from '../types/api'

interface HealthData {
  version?: string
}

export async function getApiHealth(): Promise<
  ApiResponse<HealthData>
> {
  const response = await apiClient.get<
    ApiResponse<HealthData>
  >('/api/v1/health')

  if (response.data?.success !== true) {
    throw new Error('Invalid response received from Laravel.')
  }

  return response.data
}