import apiClient, { initializeCsrf } from './client'

import type {
  ApiResponse,
  User,
} from '../types/api'

export interface LoginCredentials {
  email: string
  password: string
}

export interface RegisterCredentials {
  name: string
  email: string
  password: string
  password_confirmation: string
}

export async function getCurrentUser(): Promise<User> {
  const response = await apiClient.get<ApiResponse<User>>(
    '/api/v1/auth/me'
  )

  return response.data.data
}

export async function login(
  credentials: LoginCredentials
): Promise<User> {
  await initializeCsrf()

  await apiClient.post(
    '/api/v1/auth/login',
    credentials
  )

  return getCurrentUser()
}

export async function register(
  credentials: RegisterCredentials
): Promise<void> {
  await initializeCsrf()

  await apiClient.post(
    '/api/v1/auth/register',
    credentials
  )
}

export async function logout(): Promise<void> {
  await initializeCsrf()

  await apiClient.post(
    '/api/v1/auth/logout'
  )
}