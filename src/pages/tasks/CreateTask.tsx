import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Save, LoaderCircle } from 'lucide-react'
import { toast } from 'sonner'

import { createTask } from '../../api/tasks.api'
import { getProject } from '../../api/projects.api'
import { getUsers } from '../../api/users.api'
import { useAuth } from '../../hooks/useAuth'
import { getApiErrorMessage } from '../../utils/apiError'
import type { TaskPriority, User } from '../../types/api'

export default function CreateTask() {
  const { projectId } = useParams()
  const id = Number(projectId)
  const validId = Number.isSafeInteger(id) && id > 0

  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { user, isAdmin } = useAuth()

  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const projectQuery = useQuery({
    queryKey: ['projects', user?.id, 'detail', id],
    queryFn: () => getProject(id),
    enabled: validId && isAdmin,
  })

  const usersQuery = useQuery({
    queryKey: ['assignable-users', user?.id],
    enabled: validId && isAdmin,
    queryFn: async () => {
      const users: User[] = []
      let page = 1

      while (true) {
        const result = await getUsers({
          page,
          per_page: 100,
        })

        users.push(...result.items)

        if (page >= result.pagination.last_page) {
          return users
        }

        page++
      }
    },
  })

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (saving || !isAdmin || !validId) return

    setError('')

    const form = new FormData(event.currentTarget)
    const title = String(form.get('title') ?? '').trim()
    const description = String(form.get('description') ?? '').trim()
    const priority = String(form.get('priority')) as TaskPriority
    const assignedTo = Number(form.get('assigned_to'))
    const dueDate = new Date(String(form.get('due_date') ?? ''))

    if (title.length < 3 || !description) {
      setError('Enter a valid title and description.')
      return
    }

    if (
      Number.isNaN(dueDate.getTime()) ||
      dueDate.getTime() <= Date.now()
    ) {
      setError('The deadline must be in the future.')
      return
    }

    if (!Number.isSafeInteger(assignedTo) || assignedTo <= 0) {
      setError('Please select a team member.')
      return
    }

    setSaving(true)

    try {
      await createTask(id, {
        title,
        description,
        priority,
        assigned_to: assignedTo,
        due_date: dueDate.toISOString().replace(/\.\d{3}Z$/, 'Z'),
      })
    } catch (err) {
      setError(getApiErrorMessage(err))
      setSaving(false)
      return
    }

    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['projects'] }),
      queryClient.invalidateQueries({ queryKey: ['tasks'] }),
      queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
    ])

    toast.success('Task created successfully!')
    navigate(`/projects/${id}`, { replace: true })
  }

  const fieldClass =
    'mt-2 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-indigo-100'

  if (!validId || !isAdmin) {
    return <p>Invalid project or access denied.</p>
  }

  if (projectQuery.isPending || usersQuery.isPending) {
    return (
      <div className="flex justify-center p-12">
        <LoaderCircle className="animate-spin text-brand-600" />
      </div>
    )
  }

  if (projectQuery.isError || usersQuery.isError) {
    return (
      <div className="rounded-xl bg-white p-6">
        <p className="text-red-600">
          {getApiErrorMessage(projectQuery.error || usersQuery.error)}
        </p>
        <Link to="/projects" className="mt-4 inline-block text-brand-600">
          Back to Projects
        </Link>
      </div>
    )
  }

  const users = usersQuery.data ?? []

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        to={`/projects/${id}`}
        className="inline-flex items-center gap-2 text-sm text-slate-500"
      >
        <ArrowLeft size={17} />
        Back to Project
      </Link>

      <div>
        <h1 className="text-3xl font-bold text-slate-900">
          Create Task
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Project: {projectQuery.data?.name}
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        {error && (
          <div role="alert" className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <fieldset disabled={saving} className="space-y-6">
          <label className="block text-sm font-medium">
            Task Title *
            <input
              name="title"
              required
              minLength={3}
              maxLength={255}
              placeholder="Enter task title"
              className={fieldClass}
            />
          </label>

          <label className="block text-sm font-medium">
            Description *
            <textarea
              name="description"
              required
              rows={5}
              maxLength={5000}
              placeholder="Describe the task"
              className={fieldClass}
            />
          </label>

          <div className="grid gap-5 md:grid-cols-2">
            <label className="block text-sm font-medium">
              Priority *
              <select
                name="priority"
                defaultValue="MEDIUM"
                className={fieldClass}
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            </label>

            <label className="block text-sm font-medium">
              Due Date and Time *
              <input
                name="due_date"
                type="datetime-local"
                required
                className={fieldClass}
              />
              <span className="mt-1 block text-xs text-slate-500">
                Enter the deadline in your local time.
              </span>
            </label>
          </div>

          <label className="block text-sm font-medium">
            Assign To *
            <select
              name="assigned_to"
              required
              defaultValue=""
              className={fieldClass}
            >
              <option value="">Select a team member</option>
              {users.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name} ({member.email})
                </option>
              ))}
            </select>
          </label>

          {users.length === 0 && (
            <p className="text-sm text-amber-600">
              No assignable users are available.
            </p>
          )}

          <div className="rounded-lg bg-slate-50 p-4 text-sm text-slate-600">
            Initial Status: <strong>Pending</strong>
          </div>
        </fieldset>

        <div className="flex justify-end gap-3 border-t pt-5">
          <button
            type="button"
            disabled={saving}
            onClick={() => navigate(`/projects/${id}`)}
            className="rounded-lg border px-5 py-3 text-sm"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={saving || users.length === 0}
            className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
          >
            {saving ? (
              <LoaderCircle size={18} className="animate-spin" />
            ) : (
              <Save size={18} />
            )}

            {saving ? 'Creating...' : 'Create Task'}
          </button>
        </div>
      </form>
    </div>
  )
}