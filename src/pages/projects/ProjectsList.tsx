import { useState } from 'react'
import { Link } from 'react-router'
import { useQuery } from '@tanstack/react-query'

import {
  Folder,
  FolderOpen,
  Plus,
  Search,
  RefreshCw,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  ListTodo,
  UserRound,
  AlertCircle,
  X,
} from 'lucide-react'

import { useAuth } from '../../hooks/useAuth'
import { getProjects } from '../../api/projects.api'
import { getApiErrorMessage } from '../../utils/apiError'

const PAGE_SIZE = 12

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

export default function ProjectsList() {
  const { user, isAdmin } = useAuth()

  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)

  const {
    data,
    isPending,
    isFetching,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: [
      'projects',
      user?.id,
      { search, page, perPage: PAGE_SIZE },
    ],

    queryFn: () =>
      getProjects({
        search: search || undefined,
        page,
        per_page: PAGE_SIZE,
      }),

    enabled: !!user,
    staleTime: 30_000,
  })

  const projects = data?.items ?? []
  const pagination = data?.pagination

  function handleSearch() {
    setSearch(searchInput.trim())
    setPage(1)
  }

  function clearSearch() {
    setSearchInput('')
    setSearch('')
    setPage(1)
  }

  return (
    <div className="space-y-6">

      {/* Page heading */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand-600">

            <Folder size={16} />

            Workspace

          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Projects
          </h1>

          <p className="mt-2 text-sm text-slate-500">

            {isAdmin
              ? 'Manage and organize all your team projects.'
              : 'View your assigned projects and their tasks.'}

          </p>

        </div>

        {isAdmin && (

          <Link
            to="/projects/new"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
          >

            <Plus size={19} />

            New Project

          </Link>

        )}

      </div>

      {/* Search and filters */}

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">

        <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-center">

          <form
            onSubmit={(event) => {
              event.preventDefault()
              handleSearch()
            }}
            className="flex flex-1 flex-wrap items-center gap-3"
          >

            <div className="relative w-full max-w-md">

              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="search"
                aria-label="Search projects"
                placeholder="Search projects..."
                value={searchInput}
                onChange={(event) =>
                  setSearchInput(event.target.value)
                }
                className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-indigo-100"
              />

            </div>

            <button
              type="submit"
              className="rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-700"
            >
              Search
            </button>

            {(searchInput || search) && (

              <button
                type="button"
                onClick={clearSearch}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2.5 text-sm text-slate-500 hover:bg-slate-100"
              >

                <X size={16} />

                Clear

              </button>

            )}

          </form>

          <button
            type="button"
            onClick={() => void refetch()}
            disabled={isFetching}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-60"
          >

            <RefreshCw
              size={16}
              className={isFetching ? 'animate-spin' : ''}
            />

            Refresh

          </button>

        </div>

      </section>

      {/* Results information */}

      <div className="flex flex-wrap items-center justify-between gap-3">

        <p
          className="text-sm text-slate-500"
          aria-live="polite"
        >

          {pagination && !isError
            ? `${pagination.total} ${
                pagination.total === 1
                  ? 'project'
                  : 'projects'
              } found`
            : isPending
              ? 'Loading projects...'
              : 'Projects'}

        </p>

        {search && (

          <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-brand-600">

            Search: {search}

          </span>

        )}

      </div>

      {/* Loading state */}

      {isPending ? (

        <div
          role="status"
          aria-label="Loading projects"
          className="grid grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-3"
        >

          {Array.from({ length: 6 }).map((_, index) => (

            <div
              key={index}
              className="animate-pulse rounded-xl border border-slate-200 bg-white p-6"
            >

              <div className="h-12 w-12 rounded-xl bg-slate-200" />

              <div className="mt-5 h-5 w-3/4 rounded bg-slate-200" />

              <div className="mt-3 h-3 w-full rounded bg-slate-100" />

              <div className="mt-2 h-3 w-2/3 rounded bg-slate-100" />

              <div className="mt-6 h-8 w-full rounded bg-slate-100" />

            </div>

          ))}

        </div>

      ) : isError ? (

        /* Error state */

        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-white p-10 text-center shadow-sm"
        >

          <AlertCircle
            size={44}
            className="mx-auto text-red-500"
          />

          <h2 className="mt-4 text-lg font-semibold text-slate-900">
            Unable to load projects
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            {getApiErrorMessage(error)}
          </p>

          <button
            type="button"
            onClick={() => void refetch()}
            disabled={isFetching}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-brand-600 px-5 py-3 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-60"
          >

            <RefreshCw
              size={16}
              className={isFetching ? 'animate-spin' : ''}
            />

            Try Again

          </button>

        </div>

      ) : projects.length === 0 ? (

        /* Empty state */

        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">

          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-indigo-50">

            <FolderOpen
              size={40}
              className="text-brand-600"
            />

          </div>

          <h2 className="mt-5 text-xl font-semibold text-slate-900">

            No projects found

          </h2>

          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-500">

            {search
              ? 'No projects match your search. Try a different keyword.'
              : isAdmin
                ? 'Create your first project to start organizing tasks.'
                : 'Projects will appear here when tasks are assigned to you.'}

          </p>

          {search ? (

            <button
              type="button"
              onClick={clearSearch}
              className="mt-6 rounded-lg bg-brand-600 px-5 py-3 text-sm font-medium text-white"
            >
              Clear Search
            </button>

          ) : isAdmin && (

            <Link
              to="/projects/new"
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-brand-600 px-5 py-3 text-sm font-medium text-white hover:bg-brand-700"
            >

              <Plus size={18} />

              Create Project

            </Link>

          )}

        </div>

      ) : (

        /* Project cards */

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-3">

          {projects.map((project) => (

            <article
              key={project.id}
              className="flex min-w-0 flex-col rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-indigo-200 hover:shadow-md"
            >

              <div className="flex items-start justify-between gap-3">

                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-brand-600">

                  <Folder size={25} />

                </div>

                <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">

                  <ListTodo size={14} />

                  {project.tasks_count}{' '}

                  {project.tasks_count === 1
                    ? 'task'
                    : 'tasks'}

                </span>

              </div>

              <h2 className="mt-5 break-words text-lg font-semibold text-slate-900">

                {project.name}

              </h2>

              <p className="mt-2 line-clamp-3 min-h-[60px] text-sm leading-relaxed text-slate-500">

                {project.description ||
                  'No description provided.'}

              </p>

              {/* Project information */}

              <div className="mt-5 space-y-3 border-t border-slate-100 pt-4">

                <div className="flex items-center gap-2 text-xs text-slate-500">

                  <UserRound
                    size={16}
                    className="shrink-0 text-slate-400"
                  />

                  <span className="min-w-0 break-words">

                    Created by:{' '}

                    {project.creator?.name ?? 'Unknown'}

                  </span>

                </div>

                <div className="flex items-center gap-2 text-xs text-slate-500">

                  <CalendarDays
                    size={16}
                    className="shrink-0 text-slate-400"
                  />

                  Created: {formatDate(project.created_at)}

                </div>

              </div>

              {/* Card actions */}

              <div className="mt-auto flex flex-wrap items-center gap-3 pt-6">

                <Link
                  to={`/projects/${project.id}`}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-brand-700"
                >

                  View Project

                  <ArrowRight size={16} />

                </Link>

                {isAdmin && (

                  <Link
                    to={`/projects/${project.id}/edit`}
                    className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
                  >

                    Edit

                  </Link>

                )}

              </div>

            </article>

          ))}

        </div>

      )}

      {/* Pagination */}

      {pagination && !isError &&
        (pagination.last_page > 1 || page > 1) && (

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">

            <p className="text-sm text-slate-500">

              Page {pagination.current_page} of{' '}
              {Math.max(1, pagination.last_page)}

            </p>

            <div className="flex items-center gap-2">

              <button
                type="button"
                onClick={() =>
                  setPage((current) =>
                    Math.max(1, current - 1)
                  )
                }
                disabled={page <= 1 || isFetching}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >

                <ChevronLeft size={17} />

                Previous

              </button>

              <button
                type="button"
                onClick={() =>
                  setPage((current) => current + 1)
                }
                disabled={
                  page >= pagination.last_page ||
                  isFetching
                }
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >

                Next

                <ChevronRight size={17} />

              </button>

            </div>

          </div>

        )}

    </div>
  )
}