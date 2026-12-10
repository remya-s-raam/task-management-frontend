import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import {
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query'
import { toast } from 'sonner'

import {
  getTasks,
  updateTaskStatus,
  closeTask,
} from '../../api/tasks.api'

import { useAuth } from '../../hooks/useAuth'
import { getApiErrorMessage } from '../../utils/apiError'
import type { Task, TaskStatus } from '../../types/api'

export function TaskActions({ task }: { task: Task }) {
  const { user, isAdmin } = useAuth()
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: (action: 'IN_PROGRESS' | 'DONE' | 'CLOSED') =>
      action === 'CLOSED'
        ? closeTask(task.id)
        : updateTaskStatus(task.id, action),

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['tasks'] }),
        queryClient.invalidateQueries({ queryKey: ['projects'] }),
        queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
      ])

      toast.success('Task status updated successfully!')
    },

    onError: (error) => {
      toast.error(getApiErrorMessage(error))
      void queryClient.invalidateQueries({ queryKey: ['tasks'] })
    },
  })

  const canUpdate =
    (isAdmin || task.assigned_to === user?.id) &&
    !task.is_past_due &&
    (task.status === 'PENDING' || task.status === 'IN_PROGRESS')

  const buttonClass =
    'whitespace-nowrap rounded-lg border px-3 py-2 text-xs font-medium disabled:opacity-50'

  return (
    <div className="flex flex-wrap gap-2">
      {canUpdate && task.status === 'PENDING' && (
        <button
          type="button"
          disabled={mutation.isPending}
          onClick={() => mutation.mutate('IN_PROGRESS')}
          className={`${buttonClass} border-blue-200 text-blue-700`}
        >
          Start
        </button>
      )}

      {canUpdate && (
        <button
          type="button"
          disabled={mutation.isPending}
          onClick={() => mutation.mutate('DONE')}
          className={`${buttonClass} border-green-200 text-green-700`}
        >
          Mark Done
        </button>
      )}

      {isAdmin && task.status === 'OVERDUE' && (
        <button
          type="button"
          disabled={mutation.isPending}
          onClick={() => {
            if (window.confirm('Close this overdue task permanently?')) {
              mutation.mutate('CLOSED')
            }
          }}
          className={`${buttonClass} border-red-200 text-red-700`}
        >
          Close Task
        </button>
      )}

      {mutation.isPending && (
        <span className="text-xs text-slate-500">
          Updating...
        </span>
      )}

      {!canUpdate &&
        !(isAdmin && task.status === 'OVERDUE') && (
          <span className="text-xs text-slate-400">—</span>
        )}
    </div>
  )
}

const statuses: TaskStatus[] = [
  'PENDING',
  'IN_PROGRESS',
  'DONE',
  'OVERDUE',
  'CLOSED',
]

const statusColors: Record<TaskStatus, string> = {
  PENDING: 'bg-amber-50 text-amber-700',
  IN_PROGRESS: 'bg-blue-50 text-blue-700',
  DONE: 'bg-green-50 text-green-700',
  OVERDUE: 'bg-red-50 text-red-700',
  CLOSED: 'bg-slate-100 text-slate-600',
}

export default function Tasks() {
  const { user, isAdmin } = useAuth()
  const [params, setParams] = useSearchParams()
  const [page, setPage] = useState(1)

  const status = statuses.find(
    (value) => value === params.get('status')
  )

  const query = useQuery({
    queryKey: ['tasks', user?.id, 'all', status, page],
    queryFn: () =>
      getTasks({
        status,
        page,
        per_page: 10,
      }),
    enabled: !!user,
    refetchInterval: 60_000,
  })

  const tasks = query.data?.items ?? []
  const pagination = query.data?.pagination

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Tasks</h1>
        <p className="mt-2 text-sm text-slate-500">
          {isAdmin
            ? 'Manage all project tasks.'
            : 'Manage your assigned tasks.'}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <select
          aria-label="Filter tasks by status"
          value={status ?? ''}
          onChange={(event) => {
            setPage(1)
            setParams(
              event.target.value
                ? { status: event.target.value }
                : {}
            )
          }}
          className="rounded-lg border bg-white px-4 py-2 text-sm"
        >
          <option value="">All Statuses</option>

          {statuses.map((value) => (
            <option key={value} value={value}>
              {value.replace('_', ' ')}
            </option>
          ))}
        </select>

        <button
          type="button"
          disabled={query.isFetching}
          onClick={() => void query.refetch()}
          className="rounded-lg border bg-white px-4 py-2 text-sm"
        >
          Refresh
        </button>

        <Link
          to="/projects"
          className="rounded-lg bg-brand-600 px-4 py-2 text-sm text-white"
        >
          View Projects
        </Link>
      </div>

      {query.isPending ? (
        <p>Loading tasks...</p>
      ) : query.isError ? (
        <p role="alert" className="text-red-600">
          {getApiErrorMessage(query.error)}
        </p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                {[
                  'Task',
                  'Project',
                  'Assignee',
                  'Priority',
                  'Status',
                  'Deadline',
                  'Actions',
                ].map((heading) => (
                  <th key={heading} scope="col" className="p-4">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y">
              {tasks.map((task) => (
                <tr key={task.id}>
                  <td className="p-4 font-medium">{task.title}</td>

                  <td className="p-4">
                    <Link
                      to={`/projects/${task.project_id}`}
                      className="text-brand-600"
                    >
                      {task.project?.name}
                    </Link>
                  </td>

                  <td className="p-4">{task.assignee?.name}</td>
                  <td className="p-4">{task.priority}</td>

                  <td className="p-4">
                    <span
                      className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${statusColors[task.status]}`}
                    >
                      {task.status.replace('_', ' ')}
                    </span>
                  </td>

                  <td className="p-4 text-xs">
                    {new Date(task.due_date).toLocaleString()}
                  </td>

                  <td className="p-4">
                    <TaskActions task={task} />
                  </td>
                </tr>
              ))}

              {tasks.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-12 text-center text-slate-500">
                    No tasks found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          {pagination && (
            <div className="flex items-center justify-between border-t p-4 text-sm">
              <span>
                {pagination.total} tasks · Page {page} of{' '}
                {Math.max(1, pagination.last_page)}
              </span>

              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page <= 1 || query.isFetching}
                  onClick={() => setPage((value) => value - 1)}
                  className="rounded border px-3 py-2 disabled:opacity-40"
                >
                  Previous
                </button>

                <button
                  type="button"
                  disabled={page >= pagination.last_page || query.isFetching}
                  onClick={() => setPage((value) => value + 1)}
                  className="rounded border px-3 py-2 disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}