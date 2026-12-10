import { Link } from 'react-router'

import {
  Folder,
  ListTodo,
  CircleCheck,
  ClockAlert,
  Clock,
  Archive,
  RefreshCw,
  Plus,
  AlertCircle,
} from 'lucide-react'

import { useAuth } from '../hooks/useAuth'
import { useDashboard } from '../hooks/useDashboard'

import StatCard from '../components/ui/StatCard'
import TaskStatusOverview from '../components/ui/TaskStatusOverview'
import RecentProjects from '../components/ui/RecentProjects'
import OverdueTasks from '../components/ui/OverdueTasks'

export default function Dashboard() {
  const { user, isAdmin } = useAuth()

  const {
    stats,
    recentProjects,
    recentOverdueTasks,
    projectsQuery,
    pendingQuery,
    inProgressQuery,
    doneQuery,
    overdueQuery,
    closedQuery,
    isFetching,
    isError,
    refreshDashboard,
  } = useDashboard()

  const firstName =
    user?.name.trim().split(/\s+/)[0] || 'there'

  const taskQueries = [
    pendingQuery,
    inProgressQuery,
    doneQuery,
    overdueQuery,
    closedQuery,
  ]

  const taskStatsLoading = taskQueries.some(
    (query) => query.isPending
  )

  const taskStatsError = taskQueries.some(
    (query) => query.isError
  )

  function handleRefresh() {
    void refreshDashboard()
  }

  return (
    <div className="space-y-8">

      {/* Dashboard heading */}

      <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-center">

        <div>

          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-brand-600">
            Workspace Overview
          </p>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Welcome back, {firstName}!
          </h1>

          <p className="mt-2 text-sm text-slate-500">

            {isAdmin
              ? "Here's what's happening across your projects and team."
              : "Here's an overview of your assigned projects and tasks."}

          </p>

          <p className="mt-2 text-xs text-slate-400">

            {new Date().toLocaleDateString(undefined, {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}

          </p>

        </div>

        {/* Dashboard actions */}

        <div className="flex flex-wrap items-center gap-3">

          <button
            type="button"
            onClick={handleRefresh}
            disabled={isFetching}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 shadow-sm transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
          >

            <RefreshCw
              size={17}
              className={isFetching ? 'animate-spin' : ''}
            />

            {isFetching ? 'Refreshing...' : 'Refresh'}

          </button>

          {isAdmin && (

            <Link
              to="/projects/new"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
            >

              <Plus size={19} />

              New Project

            </Link>

          )}

        </div>

      </div>

      {/* Dashboard error notification */}

      {isError && (

        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4"
        >

          <AlertCircle
            size={21}
            className="shrink-0 text-amber-600"
          />

          <div>

            <p className="text-sm font-semibold text-amber-800">
              Some dashboard data could not be loaded.
            </p>

            <p className="mt-1 text-xs text-amber-700">
              Please refresh the dashboard to try again.
            </p>

          </div>

        </div>

      )}

      {/* Primary statistics */}

      <section
        aria-label="Project and task statistics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4"
      >

        <StatCard
          title="Total Projects"
          value={stats.totalProjects ?? '—'}
          icon={Folder}
          color="indigo"
          description={
            isAdmin
              ? 'All projects in your workspace'
              : 'Projects assigned to you'
          }
          isLoading={projectsQuery.isPending}
          isError={projectsQuery.isError}
        />

        <StatCard
          title="Active Tasks"
          value={stats.activeTasks ?? '—'}
          icon={ListTodo}
          color="blue"
          description="Pending and in-progress tasks"
          isLoading={
            pendingQuery.isPending ||
            inProgressQuery.isPending
          }
          isError={
            pendingQuery.isError ||
            inProgressQuery.isError
          }
        />

        <StatCard
          title="Completed Tasks"
          value={stats.completedTasks ?? '—'}
          icon={CircleCheck}
          color="green"
          description="Successfully completed tasks"
          isLoading={doneQuery.isPending}
          isError={doneQuery.isError}
        />

        <StatCard
          title="Overdue Tasks"
          value={stats.overdueTasks ?? '—'}
          icon={ClockAlert}
          color="red"
          description="Tasks requiring attention"
          isLoading={overdueQuery.isPending}
          isError={overdueQuery.isError}
        />

      </section>

      {/* Additional statistics */}

      <section
        aria-label="Additional task statistics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
      >

        <StatCard
          title="Pending Tasks"
          value={stats.pendingTasks ?? '—'}
          icon={Clock}
          color="amber"
          description="Tasks waiting to be started"
          isLoading={pendingQuery.isPending}
          isError={pendingQuery.isError}
        />

        <StatCard
          title="In Progress"
          value={stats.inProgressTasks ?? '—'}
          icon={ListTodo}
          color="blue"
          description="Tasks currently in progress"
          isLoading={inProgressQuery.isPending}
          isError={inProgressQuery.isError}
        />

        <StatCard
          title="Closed Tasks"
          value={stats.closedTasks ?? '—'}
          icon={Archive}
          color="slate"
          description="Administratively closed tasks"
          isLoading={closedQuery.isPending}
          isError={closedQuery.isError}
        />

      </section>

      {/* Task overview and recent projects */}

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-2">

        <TaskStatusOverview
          pending={stats.pendingTasks}
          inProgress={stats.inProgressTasks}
          completed={stats.completedTasks}
          overdue={stats.overdueTasks}
          closed={stats.closedTasks}
          total={stats.totalTasks}
          completionRate={stats.completionRate}
          isLoading={taskStatsLoading}
          isError={taskStatsError}
          onRetry={handleRefresh}
        />

        <RecentProjects
          projects={recentProjects}
          isLoading={projectsQuery.isPending}
          isError={projectsQuery.isError}
          onRetry={handleRefresh}
        />

      </div>

      {/* Overdue tasks */}

      <OverdueTasks
        tasks={recentOverdueTasks}
        isLoading={overdueQuery.isPending}
        isError={overdueQuery.isError}
        onRetry={handleRefresh}
      />

      {/* Dashboard refresh information */}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3">

        <div className="flex items-center gap-2">

          <span
            className={`h-2 w-2 rounded-full ${
              isError
                ? 'bg-amber-500'
                : isFetching
                  ? 'animate-pulse bg-blue-500'
                  : 'bg-emerald-500'
            }`}
          />

          <span className="text-xs text-slate-500">

            {isError
              ? 'Dashboard data partially unavailable'
              : isFetching
                ? 'Updating dashboard data'
                : 'Dashboard data loaded'}

          </span>

        </div>

        <p className="text-xs text-slate-400">
          Automatically refreshes every 60 seconds while active.
        </p>

      </div>

    </div>
  )
}