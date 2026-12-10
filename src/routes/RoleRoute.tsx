import { Navigate, Outlet } from 'react-router'
import { ShieldAlert, ArrowLeft } from 'lucide-react'
import { Link } from 'react-router'

import { useAuth } from '../hooks/useAuth'
import type { UserRole } from '../types/api'

interface RoleRouteProps {
  allowedRoles: UserRole[]
}

export function RoleRoute({
  allowedRoles,
}: RoleRouteProps) {
  const { user, isAuthenticated } = useAuth()

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />
  }

  if (!allowedRoles.includes(user.role)) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6">

        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">

          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-red-50">

            <ShieldAlert
              size={40}
              className="text-red-600"
            />

          </div>

          <p className="mt-6 text-sm font-semibold text-red-600">
            ERROR 403
          </p>

          <h1 className="mt-2 text-2xl font-bold text-slate-900">
            Access Denied
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-slate-500">
            You do not have the required permissions
            to access this page. Please contact your
            administrator if you believe this is an error.
          </p>

          <Link
            to="/dashboard"
            className="mt-6 inline-flex items-center justify-center gap-2 rounded-lg bg-brand-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-brand-700"
          >

            <ArrowLeft size={17} />

            Back to Dashboard

          </Link>

        </div>

      </main>
    )
  }

  return <Outlet />
}