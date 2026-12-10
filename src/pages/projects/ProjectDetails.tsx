import { useState } from 'react'

import {
  Link,
  useParams,
  useNavigate,
} from 'react-router'

import {
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

import {
  ArrowLeft,
  Folder,
  Plus,
  Pencil,
  RefreshCw,
  CalendarDays,
  UserRound,
  ListTodo,
  AlertCircle,
  LoaderCircle,
  ClipboardList,
  ChevronLeft,
  ChevronRight,
  Trash2,
} from 'lucide-react'

import { useAuth } from '../../hooks/useAuth'
import {
  getProject,
  deleteProject,
} from '../../api/projects.api'
import { getProjectTasks } from '../../api/tasks.api'
import { getApiErrorMessage } from '../../utils/apiError'

import { toast } from 'sonner'
import { TaskActions } from '../tasks/Tasks'

import type {
  TaskStatus,
  TaskPriority,
} from '../../types/api'

const PAGE_SIZE = 10

const statusStyles: Record<TaskStatus, string> = {
  PENDING: 'bg-amber-50 text-amber-700',
  IN_PROGRESS: 'bg-blue-50 text-blue-700',
  DONE: 'bg-emerald-50 text-emerald-700',
  OVERDUE: 'bg-red-50 text-red-700',
  CLOSED: 'bg-slate-100 text-slate-600',
}

const statusLabels: Record<TaskStatus, string> = {
  PENDING: 'Pending',
  IN_PROGRESS: 'In Progress',
  DONE: 'Done',
  OVERDUE: 'Overdue',
  CLOSED: 'Closed',
}

const priorityStyles: Record<TaskPriority, string> = {
  LOW: 'bg-blue-50 text-blue-700',
  MEDIUM: 'bg-amber-50 text-amber-700',
  HIGH: 'bg-red-50 text-red-700',
}

function formatDate(
  value: string,
  includeTime = false
): string {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return 'Not available'
  }

  return date.toLocaleString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...(includeTime
      ? {
          hour: 'numeric',
          minute: '2-digit',
        }
      : {}),
  })
}

export default function ProjectDetails() {
  const { projectId } = useParams()

  const id = Number(projectId)

  if (!Number.isSafeInteger(id) || id <= 0) {
    return (
      <div className="rounded-xl border border-red-200 bg-white p-10 text-center">

        <AlertCircle
          size={40}
          className="mx-auto text-red-500"
        />

        <h1 className="mt-4 text-xl font-semibold">
          Invalid Project
        </h1>

        <Link
          to="/projects"
          className="mt-5 inline-block text-sm font-medium text-brand-600"
        >
          Back to Projects
        </Link>

      </div>
    )
  }

  return (
    <ProjectDetailsContent
      key={id}
      projectId={id}
    />
  )
}

function ProjectDetailsContent({
  projectId,
}: {
  projectId: number
}) {
  const { user, isAdmin } = useAuth()

  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [page, setPage] = useState(1)
  const [isDeleting, setIsDeleting] = useState(false)

  const projectQuery = useQuery({
    queryKey: [
      'projects',
      user?.id,
      'detail',
      projectId,
    ],

    queryFn: () => getProject(projectId),

    enabled: !!user,
    staleTime: 30_000,
  })

  const tasksQuery = useQuery({
    queryKey: [
      'tasks',
      user?.id,
      'project',
      projectId,
      page,
    ],

    queryFn: () =>
      getProjectTasks(projectId, {
        page,
        per_page: PAGE_SIZE,
      }),

    enabled: !!user && projectQuery.isSuccess,
    staleTime: 30_000,
    refetchInterval: 60_000,
  })

  const project = projectQuery.data

  const tasks = tasksQuery.data?.items ?? []

  const pagination = tasksQuery.data?.pagination

  const isRefreshing =
    projectQuery.isFetching ||
    tasksQuery.isFetching

  async function handleRefresh() {
    const result = await projectQuery.refetch()

    if (result.isSuccess) {
      await tasksQuery.refetch()
    }
  }

  const canDelete =
    isAdmin &&
    projectQuery.isSuccess &&
    project?.tasks_count === 0 &&
    tasksQuery.isSuccess &&
    pagination?.total === 0

  async function handleDeleteProject() {
    if (!project || !canDelete || isDeleting || isRefreshing) {
      return
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete "${project.name}"?\n\n` +
      'This action is permanent and cannot be undone.'
    )

    if (!confirmed) return

    setIsDeleting(true)

    try {
      await deleteProject(projectId)
    } catch (error) {
      toast.error(getApiErrorMessage(error))
      setIsDeleting(false)
      void handleRefresh()
      return
    }

    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: ['projects', user?.id],
        refetchType: 'none',
      }),
      queryClient.invalidateQueries({
        queryKey: ['dashboard', user?.id],
        refetchType: 'none',
      }),
      queryClient.invalidateQueries({
        queryKey: ['tasks', user?.id],
        refetchType: 'none',
      }),
    ])

    toast.success('Project deleted successfully!')
    navigate('/projects', { replace: true })
  }

  if (projectQuery.isPending) {
    return (
      <div className="flex min-h-[300px] flex-col items-center justify-center">

        <LoaderCircle
          size={36}
          className="animate-spin text-brand-600"
        />

        <p className="mt-4 text-sm text-slate-500">
          Loading project details...
        </p>

      </div>
    )
  }

  if (projectQuery.isError || !project) {
    return (
      <div className="rounded-xl border border-red-200 bg-white p-10 text-center shadow-sm">

        <AlertCircle
          size={44}
          className="mx-auto text-red-500"
        />

        <h1 className="mt-4 text-xl font-semibold text-slate-900">
          Unable to Load Project
        </h1>

        <p className="mt-3 text-sm text-slate-500">

          {projectQuery.isError
            ? getApiErrorMessage(projectQuery.error)
            : 'Project information is unavailable.'}

        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">

          <Link
            to="/projects"
            className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600"
          >
            Back to Projects
          </Link>

          <button
            type="button"
            onClick={() => void projectQuery.refetch()}
            disabled={projectQuery.isFetching}
            className="rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-60"
          >
            Try Again
          </button>

        </div>

      </div>
    )
  }

  return (
    <div className="space-y-6">

      {/* Back navigation */}

      <Link
        to="/projects"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-brand-600"
      >

        <ArrowLeft size={17} />

        Back to Projects

      </Link>

      {/* Project heading */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div className="flex min-w-0 items-center gap-4">

          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-brand-600">

            <Folder size={29} />

          </div>

          <div className="min-w-0">

            <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
              Project Details
            </p>

            <h1 className="mt-1 break-words text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">

              {project.name}

            </h1>

          </div>

        </div>

        {/* Project actions */}

        <div className="flex flex-wrap items-center gap-3">

          <button
            type="button"
            onClick={() => void handleRefresh()}
            disabled={isRefreshing}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-60"
          >

            <RefreshCw
              size={17}
              className={isRefreshing ? 'animate-spin' : ''}
            />

            Refresh

          </button>

          {isAdmin && (

            <Link
              to={`/projects/${projectId}/edit`}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >

              <Pencil size={17} />

              Edit Project

            </Link>

          )}

          {isAdmin && (
            <button
              type="button"
              onClick={() => void handleDeleteProject()}
              disabled={!canDelete || isDeleting || isRefreshing}
              title={canDelete
                ? 'Delete this project'
                : 'Only projects confirmed to have no tasks can be deleted'}
              className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {isDeleting ? (
                <LoaderCircle size={17} className="animate-spin" />
              ) : (
                <Trash2 size={17} />
              )}
              {isDeleting ? 'Deleting...' : 'Delete Project'}
            </button>
          )}

          {isAdmin && (

            <Link
              to={`/projects/${projectId}/tasks/new`}
              className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
            >

              <Plus size={18} />

              Create Task

            </Link>

          )}

        </div>

      </div>

      {/* Project information */}

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">

        <h2 className="text-lg font-semibold text-slate-900">
          Project Information
        </h2>

        <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-600">

          {project.description ||
            'No project description provided.'}

        </p>

        <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-100 pt-6 sm:grid-cols-2 xl:grid-cols-4">

          <div className="rounded-lg bg-slate-50 p-4">

            <UserRound
              size={20}
              className="text-brand-600"
            />

            <p className="mt-3 text-xs text-slate-500">
              Created By
            </p>

            <p className="mt-1 break-words text-sm font-semibold text-slate-900">

              {project.creator?.name ?? 'Unknown'}

            </p>

          </div>

          <div className="rounded-lg bg-slate-50 p-4">

            <CalendarDays
              size={20}
              className="text-brand-600"
            />

            <p className="mt-3 text-xs text-slate-500">
              Created Date
            </p>

            <p className="mt-1 text-sm font-semibold text-slate-900">

              {formatDate(project.created_at)}

            </p>

          </div>

          <div className="rounded-lg bg-slate-50 p-4">

            <ListTodo
              size={20}
              className="text-brand-600"
            />

            <p className="mt-3 text-xs text-slate-500">
              Total Accessible Tasks
            </p>

            <p className="mt-1 text-xl font-bold text-slate-900">

              {pagination?.total ?? project.tasks_count}

            </p>

          </div>

          <div className="rounded-lg bg-slate-50 p-4">

            <RefreshCw
              size={20}
              className="text-brand-600"
            />

            <p className="mt-3 text-xs text-slate-500">
              Last Updated
            </p>

            <p className="mt-1 text-sm font-semibold text-slate-900">

              {formatDate(project.updated_at)}

            </p>

          </div>

        </div>

      </section>

      {/* Project tasks */}

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 p-6">

          <div className="flex items-center gap-3">

            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-brand-600">

              <ClipboardList size={22} />

            </div>

            <div>

              <h2 className="text-lg font-semibold text-slate-900">
                Project Tasks
              </h2>

              <p className="mt-1 text-xs text-slate-500">

                {isAdmin
                  ? 'Manage tasks within this project.'
                  : 'View your assigned tasks in this project.'}

              </p>

            </div>

          </div>

          {pagination && (

            <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">

              {pagination.total} tasks

            </span>

          )}

        </div>

        {/* Tasks loading state */}

        {tasksQuery.isPending ? (

          <div className="flex items-center justify-center gap-3 p-12 text-sm text-slate-500">

            <LoaderCircle
              size={24}
              className="animate-spin text-brand-600"
            />

            Loading tasks...

          </div>

        ) : tasksQuery.isError ? (

          <div className="p-10 text-center">

            <AlertCircle
              size={36}
              className="mx-auto text-red-500"
            />

            <p className="mt-4 font-semibold text-slate-900">
              Unable to load tasks
            </p>

            <p className="mt-2 text-sm text-slate-500">

              {getApiErrorMessage(tasksQuery.error)}

            </p>

            <button
              type="button"
              onClick={() => void tasksQuery.refetch()}
              disabled={tasksQuery.isFetching}
              className="mt-5 rounded-lg bg-brand-600 px-4 py-2.5 text-sm text-white disabled:opacity-60"
            >

              Try Again

            </button>

          </div>

        ) : tasks.length === 0 ? (

          /* Empty state */

          <div className="px-6 py-16 text-center">

            <ClipboardList
              size={48}
              className="mx-auto text-slate-300"
            />

            <h3 className="mt-4 text-lg font-semibold text-slate-900">

              No tasks found

            </h3>

            <p className="mt-2 text-sm text-slate-500">

              {isAdmin
                ? 'Create a task to start organizing this project.'
                : 'No tasks are currently assigned to you in this project.'}

            </p>

            {isAdmin && (

              <Link
                to={`/projects/${projectId}/tasks/new`}
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-brand-600 px-5 py-3 text-sm font-medium text-white"
              >

                <Plus size={18} />

                Create Task

              </Link>

            )}

          </div>

        ) : (

          /* Task table */

          <div className="overflow-x-auto">

            <table className="w-full min-w-[1050px] text-left">

              <thead className="bg-slate-50">

                <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">

                  <th scope="col" className="px-6 py-4">
                    Task
                  </th>

                  <th scope="col" className="px-4 py-4">
                    Assigned To
                  </th>

                  <th scope="col" className="px-4 py-4">
                    Priority
                  </th>

                  <th scope="col" className="px-4 py-4">
                    Status
                  </th>

                  <th scope="col" className="px-4 py-4">
                    Due Date
                  </th>

                  <th scope="col" className="px-4 py-4">
                    Actions
                  </th>

                </tr>

              </thead>

              <tbody className="divide-y divide-slate-100">

                {tasks.map((task) => (

                  <tr
                    key={task.id}
                    className="transition hover:bg-slate-50"
                  >

                    <td className="max-w-xs px-6 py-5">

                      <p className="break-words text-sm font-semibold text-slate-900">

                        {task.title}

                      </p>

                      <p className="mt-1 line-clamp-2 text-xs text-slate-500">

                        {task.description ||
                          'No description'}

                      </p>

                      <p className="mt-2 text-xs text-slate-400">

                        Task #{task.id}

                      </p>

                    </td>

                    <td className="px-4 py-5">

                      <span className="text-sm text-slate-600">

                        {task.assignee?.name ?? 'Unassigned'}

                      </span>

                    </td>

                    <td className="px-4 py-5">

                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${priorityStyles[task.priority]}`}
                      >

                        {task.priority}

                      </span>

                    </td>

                    <td className="px-4 py-5">

                      <span
                        className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[task.status]}`}
                      >

                        {statusLabels[task.status]}

                      </span>

                    </td>

                    <td className="px-4 py-5">

                      <p
                        className={`whitespace-nowrap text-xs font-medium ${
                          task.status === 'OVERDUE'
                            ? 'text-red-600'
                            : 'text-slate-600'
                        }`}
                      >

                        {formatDate(task.due_date, true)}

                      </p>

                      {task.status === 'OVERDUE' && (

                        <p className="mt-1 text-xs text-red-500">
                          Deadline exceeded
                        </p>

                      )}

                    </td>

                    <td className="px-4 py-5">
                      <TaskActions task={task} />
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

        {/* Pagination */}

        {pagination && !tasksQuery.isError &&
          (pagination.last_page > 1 || page > 1) && (

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 p-4">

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
                  disabled={
                    page <= 1 ||
                    tasksQuery.isFetching
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 disabled:opacity-40"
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
                    tasksQuery.isFetching
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 disabled:opacity-40"
                >

                  Next

                  <ChevronRight size={17} />

                </button>

              </div>

            </div>

          )}

      </section>

    </div>
  )
}