import { useState } from 'react'

import {
  NavLink,
  Outlet,
} from 'react-router'

import {
  Layers3,
  LayoutDashboard,
  Folder,
  ListTodo,
  LogOut,
  LoaderCircle,
  Menu,
  X,
  ShieldCheck,
  UserRound,
} from 'lucide-react'

import { toast } from 'sonner'

import { useAuth } from '../hooks/useAuth'
import { getApiErrorMessage } from '../utils/apiError'

const navigationItems = [
  {
    label: 'Dashboard',
    path: '/dashboard',
    icon: LayoutDashboard,
  },
  {
    label: 'Projects',
    path: '/projects',
    icon: Folder,
  },
  {
    label: 'Tasks',
    path: '/tasks',
    icon: ListTodo,
  },
]

export default function AppLayout() {
  const { user, isAdmin, logout } = useAuth()

  const [isLoggingOut, setIsLoggingOut] =
    useState(false)

  const [mobileMenuOpen, setMobileMenuOpen] =
    useState(false)

  const initials =
    user?.name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((name) => name.charAt(0))
      .join('')
      .toUpperCase() || 'U'

  async function handleLogout() {
    setIsLoggingOut(true)

    try {
      await logout()

      toast.success('Logged out successfully.')
    } catch (error) {
      toast.error(getApiErrorMessage(error))
    } finally {
      setIsLoggingOut(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">

      {/* Mobile header */}

      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 lg:hidden">

        <div className="flex items-center gap-3">

          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white">

            <Layers3 size={22} />

          </div>

          <span className="text-lg font-bold text-slate-900">
            TaskFlow
          </span>

        </div>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label={
            mobileMenuOpen
              ? 'Close navigation'
              : 'Open navigation'
          }
          aria-expanded={mobileMenuOpen}
          aria-controls="workspace-sidebar"
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
        >

          {mobileMenuOpen
            ? <X size={24} />
            : <Menu size={24} />}

        </button>

      </header>

      {/* Sidebar */}

      <aside
        id="workspace-sidebar"
        className={`flex-col bg-slate-900 text-white lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:flex lg:w-64 ${
          mobileMenuOpen ? 'flex' : 'hidden'
        }`}
      >

        {/* Desktop branding */}

        <div className="hidden items-center gap-3 px-6 py-7 lg:flex">

          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-600">

            <Layers3 size={26} />

          </div>

          <div>

            <h1 className="text-xl font-bold tracking-tight">
              TaskFlow
            </h1>

            <p className="text-xs text-slate-400">
              Project Management
            </p>

          </div>

        </div>

        {/* Navigation */}

        <nav
          aria-label="Main navigation"
          className="flex-1 overflow-y-auto px-4 py-6"
        >

          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">

            Workspace

          </p>

          <div className="space-y-1.5">

            {navigationItems.map((item) => {

              const Icon = item.icon

              return (

                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/dashboard'}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition ${
                      isActive
                        ? 'bg-brand-600 text-white'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`
                  }
                >

                  <Icon size={20} />

                  {item.label}

                </NavLink>

              )
            })}

          </div>

          {/* Account role */}

          <div className="mt-8 rounded-xl border border-slate-700 bg-slate-800/50 p-4">

            <div className="flex items-center gap-2">

              {isAdmin
                ? <ShieldCheck size={18} className="text-indigo-400" />
                : <UserRound size={18} className="text-indigo-400" />}

              <span className="text-sm font-semibold">

                {isAdmin ? 'Administrator' : 'Team Member'}

              </span>

            </div>

            <p className="mt-2 text-xs leading-relaxed text-slate-400">

              {isAdmin
                ? 'Manage projects, tasks and team assignments.'
                : 'Manage your assigned projects and tasks.'}

            </p>

          </div>

        </nav>

        {/* Sidebar user profile */}

        <div className="border-t border-slate-800 p-4">

          <div className="flex items-center gap-3 rounded-lg p-2">

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-500/20 text-sm font-semibold text-indigo-300">

              {initials}

            </div>

            <div className="min-w-0">

              <p className="truncate text-sm font-semibold text-white">

                {user?.name}

              </p>

              <p className="truncate text-xs text-slate-400">

                {user?.email}

              </p>

            </div>

          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="mt-3 flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white disabled:opacity-60"
          >

            {isLoggingOut
              ? <LoaderCircle size={19} className="animate-spin" />
              : <LogOut size={19} />}

            {isLoggingOut ? 'Signing out...' : 'Sign out'}

          </button>

        </div>

      </aside>

      {/* Main workspace */}

      <div className="min-w-0 lg:pl-64">

        {/* Desktop header */}

        <header className="sticky top-0 z-20 hidden items-center justify-between border-b border-slate-200 bg-white px-8 py-4 lg:flex">

          <div>

            <p className="text-sm font-semibold text-slate-900">

              Workspace

            </p>

            <p className="mt-0.5 text-xs text-slate-500">

              Task & Project Management System

            </p>

          </div>

          <div className="flex items-center gap-3">

            <div className="text-right">

              <p className="text-sm font-semibold text-slate-900">

                {user?.name}

              </p>

              <p className="text-xs text-slate-500">

                {isAdmin ? 'Administrator' : 'Team Member'}

              </p>

            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-50 text-sm font-semibold text-brand-600">

              {initials}

            </div>

          </div>

        </header>

        {/* Page content */}

        <main className="mx-auto max-w-screen-2xl p-4 sm:p-6 lg:p-8">

          <Outlet />

        </main>

        {/* Footer */}

        <footer className="px-6 py-5 text-center text-xs text-slate-400">

          © {new Date().getFullYear()} TaskFlow.
          All rights reserved.

        </footer>

      </div>

    </div>
  )
}