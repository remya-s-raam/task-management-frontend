import type { ReactNode } from 'react'
import { isAxiosError } from 'axios'

import {
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

import { AuthContext } from './AuthContext'

import {
  getCurrentUser,
  login as loginApi,
  register as registerApi,
  logout as logoutApi,
} from '../api/auth.api'

import type {
  LoginCredentials,
  RegisterCredentials,
} from '../api/auth.api'

import type { User } from '../types/api'

const AUTH_QUERY_KEY = ['auth-user'] as const

interface AuthProviderProps {
  children: ReactNode
}

async function fetchAuthenticatedUser(): Promise<User | null> {
  try {
    return await getCurrentUser()
  } catch (error) {
    if (
      isAxiosError(error) &&
      error.response?.status === 401
    ) {
      return null
    }

    throw error
  }
}

export function AuthProvider({
  children,
}: AuthProviderProps) {
  const queryClient = useQueryClient()

  const {
    data,
    isPending,
    isError,
    refetch,
  } = useQuery({
    queryKey: AUTH_QUERY_KEY,
    queryFn: fetchAuthenticatedUser,
    retry: false,
    staleTime: 0,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  })

  const user = isError ? null : (data ?? null)

  async function resetUserCache(
    authenticatedUser: User | null
  ): Promise<void> {
    await queryClient.cancelQueries()

    queryClient.removeQueries({
      predicate: (query) =>
        query.queryKey[0] !== AUTH_QUERY_KEY[0],
    })

    queryClient.setQueryData<User | null>(
      AUTH_QUERY_KEY,
      authenticatedUser
    )
  }

  async function login(
    credentials: LoginCredentials
  ): Promise<User> {
    const authenticatedUser = await loginApi(
      credentials
    )

    await resetUserCache(authenticatedUser)

    return authenticatedUser
  }

  async function register(
    credentials: RegisterCredentials
  ): Promise<void> {
    await registerApi(credentials)
  }

  async function logout(): Promise<void> {
    try {
      await logoutApi()
    } catch (error) {
      if (
        !isAxiosError(error) ||
        error.response?.status !== 401
      ) {
        throw error
      }
    }

    await resetUserCache(null)
  }

  async function refreshUser(): Promise<void> {
    await refetch({
      throwOnError: true,
    })
  }

  return (
    <AuthContext.Provider
      value={{
        user,

        isAuthenticated: user !== null,

        isAdmin: user?.role === 'ADMIN',

        isLoading: isPending,

        isError,

        login,

        register,

        logout,

        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}