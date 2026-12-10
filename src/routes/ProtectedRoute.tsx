import { Navigate, Outlet, useLocation } from 'react-router'

import {
  LoaderCircle,
  AlertCircle,
  RefreshCw,
} from 'lucide-react'

import { useAuth } from '../hooks/useAuth'

export function ProtectedRoute() {
  const {
    isAuthenticated,
    isLoading,
    isError,
    refreshUser,
  } = useAuth()

  const location = useLocation()

  if (isLoading) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 p-6">

        <LoaderCircle
          size={36}
          className="animate-spin text-brand-600"
        />

        <p className="mt-4 text-sm font-medium text-slate-600">
          Verifying your session...
        </p>

      </main>
    )
  }

  if (isError) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6">

        <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">

          <AlertCircle
            size={40}
            className="mx-auto text-red-500"
          />

          <h1 className="mt-4 text-xl font-semibold text-slate-900">
            Unable to verify your session
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            We could not connect to the server.
            Please check your connection and try again.
          </p>

          <button
            type="button"
            onClick={() => {
              void refreshUser().catch(() => {})
            }}
            className="mt-6 inline-flex items-center justify-center gap-2 rounded-lg bg-brand-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-brand-700"
          >

            <RefreshCw size={16} />

            Try Again

          </button>

        </div>

      </main>
    )
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    )
  }

  return <Outlet />
}