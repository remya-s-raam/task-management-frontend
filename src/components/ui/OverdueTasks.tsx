import { Link } from 'react-router'

import {
  ClockAlert,
  ArrowRight,
  AlertCircle,
  RefreshCw,
  CheckCircle2,
  CalendarDays,
  UserRound,
  Folder,
} from 'lucide-react'

import type {
  Task,
  TaskPriority,
} from '../../types/api'

interface OverdueTasksProps {
  tasks: Task[]
  isLoading?: boolean
  isError?: boolean
  onRetry?: () => void
}

const priorityStyles: Record<TaskPriority, string> = {
  HIGH: 'bg-red-50 text-red-700',
  MEDIUM: 'bg-amber-50 text-amber-700',
  LOW: 'bg-blue-50 text-blue-700',
}

function formatDate(value: string): string {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return 'Not available'
  }

  return date.toLocaleString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

function getOverdueDuration(value: string): string {
  const dueDate = new Date(value).getTime()

  if (Number.isNaN(dueDate)) {
    return 'Overdue'
  }

  const difference = Date.now() - dueDate

  if (difference <= 0) {
    return 'Overdue'
  }

  const minutes = Math.floor(
    difference / 60_000
  )

  const hours = Math.floor(minutes / 60)

  const days = Math.floor(hours / 24)

  if (days >= 1) {
    return `${days} ${days === 1 ? 'day' : 'days'} overdue`
  }

  if (hours >= 1) {
    return `${hours} ${hours === 1 ? 'hour' : 'hours'} overdue`
  }

  if (minutes >= 1) {
    return `${minutes} ${minutes === 1 ? 'minute' : 'minutes'} overdue`
  }

  return 'Just overdue'
}

export default function OverdueTasks({
  tasks,
  isLoading = false,
  isError = false,
  onRetry,
}: OverdueTasksProps) {
  return (
    <section
      className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
      aria-busy={isLoading}
    >

      {/* Section heading */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div className="flex items-center gap-3">

          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-50 text-red-600">

            <ClockAlert
              size={22}
              aria-hidden="true"
            />

          </div>

          <div>

            <h2 className="text-lg font-semibold text-slate-900">
              Overdue Tasks
            </h2>

            <p className="mt-0.5 text-xs text-slate-500">
              Tasks requiring immediate attention
            </p>

          </div>

        </div>

        <Link
          to="/tasks?status=OVERDUE"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-600 hover:text-brand-700"
        >

          View all

          <ArrowRight size={16} />

        </Link>

      </div>

      {/* Loading state */}

      {isLoading ? (

        <div
          role="status"
          aria-label="Loading overdue tasks"
          className="mt-6 space-y-4"
        >

          {Array.from({ length: 3 }).map((_, index) => (

            <div
              key={index}
              className="animate-pulse rounded-lg border border-slate-100 p-4"
            >

              <div className="h-4 w-2/3 rounded bg-slate-200" />

              <div className="mt-3 h-3 w-1/2 rounded bg-slate-100" />

              <div className="mt-3 h-3 w-1/3 rounded bg-slate-100" />

            </div>

          ))}

        </div>

      ) : isError ? (

        /* Error state */

        <div
          role="alert"
          className="mt-6 rounded-lg border border-red-100 bg-red-50 p-6 text-center"
        >

          <AlertCircle
            size={32}
            className="mx-auto text-red-500"
          />

          <p className="mt-3 text-sm font-semibold text-red-700">
            Unable to load overdue tasks
          </p>

          <p className="mt-1 text-xs text-red-600">
            Please try refreshing the dashboard.
          </p>

          {onRetry && (

            <button
              type="button"
              onClick={onRetry}
              className="mt-4 inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2 text-xs font-medium text-red-700 hover:bg-red-50"
            >

              <RefreshCw size={15} />

              Try Again

            </button>

          )}

        </div>

      ) : tasks.length === 0 ? (

        /* Empty state */

        <div className="mt-6 rounded-xl border border-emerald-100 bg-emerald-50 px-6 py-10 text-center">

          <CheckCircle2
            size={42}
            className="mx-auto text-emerald-500"
          />

          <h3 className="mt-4 text-sm font-semibold text-emerald-700">
            No overdue tasks
          </h3>

          <p className="mt-2 text-xs text-emerald-600">
            None of your accessible tasks are currently
            marked as overdue.
          </p>

        </div>

      ) : (

        /* Overdue task list */

        <div className="mt-6 space-y-3">

          {tasks.map((task) => (

            <Link
              key={task.id}
              to={`/projects/${task.project_id}`}
              className="group block rounded-xl border border-red-100 bg-red-50/30 p-4 transition hover:border-red-200 hover:bg-red-50"
            >

              {/* Task title and priority */}

              <div className="flex items-start justify-between gap-3">

                <h3 className="min-w-0 break-words text-sm font-semibold text-slate-900 group-hover:text-brand-600">

                  {task.title}

                </h3>

                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${priorityStyles[task.priority]}`}
                >

                  {task.priority}

                </span>

              </div>

              {/* Project information */}

              <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">

                <Folder
                  size={15}
                  className="shrink-0"
                />

                <span className="truncate">
                  {task.project?.name ?? 'Unknown project'}
                </span>

              </div>

              {/* Assigned user */}

              <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">

                <UserRound
                  size={15}
                  className="shrink-0"
                />

                <span>
                  {task.assignee?.name ?? 'Unassigned'}
                </span>

              </div>

              {/* Due date */}

              <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">

                <CalendarDays
                  size={15}
                  className="shrink-0"
                />

                <span>
                  Due: {formatDate(task.due_date)}
                </span>

              </div>

              {/* Overdue duration */}

              <div className="mt-4 flex items-center justify-between gap-3">

                <span className="inline-flex items-center gap-1.5 rounded-md bg-red-100 px-2 py-1 text-xs font-semibold text-red-700">

                  <ClockAlert size={14} />

                  {getOverdueDuration(task.due_date)}

                </span>

                <ArrowRight
                  size={17}
                  className="shrink-0 text-slate-400 transition group-hover:translate-x-1 group-hover:text-brand-600"
                  aria-hidden="true"
                />

              </div>

            </Link>

          ))}

        </div>

      )}

    </section>
  )
}