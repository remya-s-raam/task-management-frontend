import { createContext } from 'react'

import type { User } from '../types/api'

import type {
  LoginCredentials,
  RegisterCredentials,
} from '../api/auth.api'

export interface AuthContextValue {
  user: User | null

  isAuthenticated: boolean

  isAdmin: boolean

  isLoading: boolean

  isError: boolean

  login: (
    credentials: LoginCredentials
  ) => Promise<User>

  register: (
    credentials: RegisterCredentials
  ) => Promise<void>

  logout: () => Promise<void>

  refreshUser: () => Promise<void>
}

export const AuthContext =
  createContext<AuthContextValue | undefined>(
    undefined
  )