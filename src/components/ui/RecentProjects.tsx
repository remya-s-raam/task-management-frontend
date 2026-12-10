import { Link } from 'react-router'

import {
  Folder,
  FolderOpen,
  ArrowRight,
  AlertCircle,
  RefreshCw,
  ListTodo,
  CalendarDays,
} from 'lucide-react'

import type { Project } from '../../types/api'

interface RecentProjectsProps {
  projects: Project[]
  isLoading?: boolean
  isError?: boolean
  onRetry?: () => void
}

function formatDate(value: string): string {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return 'Not available'
  }

  return date.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export default function RecentProjects({
  projects,
  isLoading = false,
  isError = false,
  onRetry,
}: RecentProjectsProps) {
  return (
    <section
      className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
      aria-busy={isLoading}
    >

      {/* Section heading */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div className="flex items-center gap-3">

          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-brand-600">

            <Folder size={22} aria-hidden="true" />

          </div>

          <div>

            <h2 className="text-lg font-semibold text-slate-900">
              Recent Projects
            </h2>

            <p className="mt-0.5 text-xs text-slate-500">
              Your accessible projects
            </p>

          </div>

        </div>

        <Link
          to="/projects"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-600 transition hover:text-brand-700"
        >

          View all

          <ArrowRight size={16} />

        </Link>

      </div>

      {/* Loading state */}

      {isLoading ? (

        <div
          role="status"
          aria-label="Loading projects"
          className="mt-6 space-y-4"
        >

          {Array.from({ length: 3 }).map((_, index) => (

            <div
              key={index}
              className="flex animate-pulse items-center gap-4 rounded-lg border border-slate-100 p-4"
            >

              <div className="h-11 w-11 shrink-0 rounded-lg bg-slate-200" />

              <div className="flex-1 space-y-2">

                <div className="h-4 w-2/3 rounded bg-slate-200" />

                <div className="h-3 w-1/2 rounded bg-slate-100" />

              </div>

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
            Unable to load projects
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

      ) : projects.length === 0 ? (

        /* Empty state */

        <div className="mt-6 rounded-xl border border-dashed border-slate-200 bg-slate-50 px-6 py-10 text-center">

          <FolderOpen
            size={42}
            className="mx-auto text-slate-400"
          />

          <h3 className="mt-4 text-sm font-semibold text-slate-700">
            No projects found
          </h3>

          <p className="mt-2 text-xs leading-relaxed text-slate-500">
            Projects will appear here once they are
            created or assigned to you.
          </p>

        </div>

      ) : (

        /* Project list */

        <div className="mt-6 space-y-3">

          {projects.map((project) => (

            <Link
              key={project.id}
              to={`/projects/${project.id}`}
              className="group flex items-start gap-4 rounded-xl border border-slate-200 p-4 transition hover:border-indigo-200 hover:bg-indigo-50/30"
            >

              {/* Project icon */}

              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-brand-600">

                <Folder size={22} />

              </div>

              {/* Project information */}

              <div className="min-w-0 flex-1">

                <h3 className="truncate text-sm font-semibold text-slate-900 transition group-hover:text-brand-600">

                  {project.name}

                </h3>

                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500">

                  {project.description ||
                    'No description provided.'}

                </p>

                {/* Project metadata */}

                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">

                  <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600">

                    <ListTodo size={14} />

                    {project.tasks_count}{' '}

                    {project.tasks_count === 1
                      ? 'task'
                      : 'tasks'}

                  </span>

                  <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">

                    <CalendarDays size={14} />

                    {formatDate(project.created_at)}

                  </span>

                </div>

              </div>

              <ArrowRight
                size={18}
                className="mt-1 shrink-0 text-slate-400 transition group-hover:translate-x-1 group-hover:text-brand-600"
                aria-hidden="true"
              />

            </Link>

          ))}

        </div>

      )}

    </section>
  )
}