import { isAxiosError } from 'axios'
import type { ApiErrorResponse } from '../types/api'

export function getApiErrorMessage(
  error: unknown
): string {
  if (!isAxiosError<ApiErrorResponse>(error)) {
    return error instanceof Error
      ? error.message
      : 'An unexpected error occurred.'
  }

  if (error.code === 'ECONNABORTED') {
    return 'The request timed out. Please try again.'
  }

  if (!error.response) {
    return 'Unable to connect to the server. Please check your connection.'
  }

  const status = error.response.status

  switch (status) {
    case 401:
      return (
        error.response.data?.message ||
        'Authentication is required.'
      )

    case 403:
      return 'You do not have permission to perform this action.'

    case 404:
      return 'The requested resource was not found.'

    case 409:
      return (
        error.response.data?.message ||
        'This action conflicts with the current task status.'
      )

    case 419:
      return 'Your session has expired. Please try again.'

    case 422:
      return (
        error.response.data?.message ||
        'Please check the information you entered.'
      )

    case 429:
      return 'Too many requests. Please try again later.'

    default:
      if (status >= 500) {
        return 'A server error occurred. Please try again later.'
      }

      return (
        error.response.data?.message ||
        'Something went wrong.'
      )
  }
}

export function getValidationErrors(
  error: unknown
): Record<string, string[]> {
  if (
    isAxiosError<ApiErrorResponse>(error) &&
    error.response?.status === 422
  ) {
    return error.response.data?.errors ?? {}
  }

  return {}
}