import { useState } from 'react'

import {
  Link,
  useNavigate,
  useParams,
} from 'react-router'

import {
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

import {
  ArrowLeft,
  Pencil,
  Save,
  LoaderCircle,
  AlertCircle,
  Folder,
  Info,
} from 'lucide-react'

import { toast } from 'sonner'

import {
  getProject,
  updateProject,
} from '../../api/projects.api'

import { useAuth } from '../../hooks/useAuth'

import {
  getApiErrorMessage,
  getValidationErrors,
} from '../../utils/apiError'

import type { Project } from '../../types/api'

const projectSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, 'Project name must contain at least 3 characters.')
    .max(255, 'Project name must not exceed 255 characters.'),

  description: z
    .string()
    .trim(),
})

type ProjectFormData = z.infer<typeof projectSchema>

export default function EditProject() {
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
    <EditProjectContent
      key={id}
      projectId={id}
    />
  )
}

function EditProjectContent({
  projectId,
}: {
  projectId: number
}) {
  const { user } = useAuth()

  const projectQuery = useQuery({
    queryKey: [
      'projects',
      user?.id,
      'detail',
      projectId,
    ],

    queryFn: () => getProject(projectId),

    enabled: !!user,
    staleTime: 0,
  })

  if (projectQuery.isPending) {
    return (
      <div className="flex min-h-[300px] flex-col items-center justify-center">

        <LoaderCircle
          size={36}
          className="animate-spin text-brand-600"
        />

        <p className="mt-4 text-sm text-slate-500">
          Loading project information...
        </p>

      </div>
    )
  }

  if (projectQuery.isError || !projectQuery.data) {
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
    <EditProjectForm
      key={projectQuery.data.id}
      project={projectQuery.data}
    />
  )
}

function EditProjectForm({
  project,
}: {
  project: Project
}) {
  const navigate = useNavigate()

  const queryClient = useQueryClient()

  const { user } = useAuth()

  const [serverError, setServerError] =
    useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setError,
    formState: {
      errors,
      isSubmitting,
      isDirty,
    },
  } = useForm<ProjectFormData>({
    resolver: zodResolver(projectSchema),

    defaultValues: {
      name: project.name,
      description: project.description ?? '',
    },
  })

  async function onSubmit(data: ProjectFormData) {
    setServerError(null)

    try {
      const updatedProject = await updateProject(
        project.id,
        {
          name: data.name,
          description: data.description || null,
        }
      )

      queryClient.setQueryData(
        ['projects', user?.id, 'detail', project.id],
        updatedProject
      )

    } catch (error) {
      const validationErrors =
        getValidationErrors(error)

      const fields: Array<keyof ProjectFormData> = [
        'name',
        'description',
      ]

      fields.forEach((field) => {
        if (validationErrors[field]?.length) {
          setError(field, {
            type: 'server',
            message: validationErrors[field][0],
          })
        }
      })

      setServerError(getApiErrorMessage(error))

      return
    }

    // Refresh affected API caches

    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: ['projects', user?.id],
      }),

      queryClient.invalidateQueries({
        queryKey: ['tasks', user?.id],
      }),

      queryClient.invalidateQueries({
        queryKey: ['dashboard', user?.id],
      }),
    ])

    toast.success('Project updated successfully!')

    navigate(`/projects/${project.id}`, {
      replace: true,
    })
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">

      {/* Back navigation */}

      <Link
        to={`/projects/${project.id}`}
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-brand-600"
      >

        <ArrowLeft size={17} />

        Back to Project

      </Link>

      {/* Page heading */}

      <div className="flex items-start gap-4">

        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-brand-600">

          <Pencil size={27} />

        </div>

        <div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Edit Project
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Update the information for {project.name}.
          </p>

        </div>

      </div>

      {/* Project editing form */}

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

        <div className="border-b border-slate-200 px-6 py-5">

          <div className="flex items-center gap-2">

            <Folder
              size={20}
              className="text-brand-600"
            />

            <h2 className="text-lg font-semibold text-slate-900">
              Project Information
            </h2>

          </div>

          <p className="mt-1 text-xs text-slate-500">
            Update the existing project details below.
          </p>

        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
        >

          <div className="space-y-6 p-6">

            {/* Server error */}

            {serverError && (

              <div
                role="alert"
                className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
              >

                <AlertCircle
                  size={20}
                  className="shrink-0"
                />

                <span>{serverError}</span>

              </div>

            )}

            {/* Project name */}

            <div>

              <label
                htmlFor="name"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >

                Project Name

                <span className="ml-1 text-red-500">
                  *
                </span>

              </label>

              <input
                id="name"
                type="text"
                maxLength={255}
                disabled={isSubmitting}
                aria-required="true"
                aria-invalid={!!errors.name}
                aria-describedby={
                  errors.name ? 'name-error' : undefined
                }
                {...register('name')}
                className={`w-full rounded-lg border bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-indigo-100 disabled:opacity-60 ${
                  errors.name
                    ? 'border-red-400'
                    : 'border-slate-300'
                }`}
              />

              {errors.name && (

                <p
                  id="name-error"
                  className="mt-2 text-xs text-red-600"
                >

                  {errors.name.message}

                </p>

              )}

            </div>

            {/* Project description */}

            <div>

              <label
                htmlFor="description"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >

                Project Description

                <span className="ml-2 text-xs font-normal text-slate-400">
                  Optional
                </span>

              </label>

              <textarea
                id="description"
                rows={6}
                disabled={isSubmitting}
                aria-invalid={!!errors.description}
                aria-describedby={
                  errors.description
                    ? 'description-error'
                    : undefined
                }
                {...register('description')}
                className={`w-full resize-y rounded-lg border bg-white px-4 py-3 text-sm leading-relaxed text-slate-900 outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-indigo-100 disabled:opacity-60 ${
                  errors.description
                    ? 'border-red-400'
                    : 'border-slate-300'
                }`}
              />

              {errors.description && (

                <p
                  id="description-error"
                  className="mt-2 text-xs text-red-600"
                >

                  {errors.description.message}

                </p>

              )}

            </div>

            {/* Existing project metadata */}

            <div className="grid grid-cols-1 gap-4 rounded-lg border border-slate-200 bg-slate-50 p-4 sm:grid-cols-3">

              <div>

                <p className="text-xs font-medium uppercase text-slate-500">
                  Project ID
                </p>

                <p className="mt-2 text-sm font-semibold text-slate-900">
                  #{project.id}
                </p>

              </div>

              <div>

                <p className="text-xs font-medium uppercase text-slate-500">
                  Created By
                </p>

                <p className="mt-2 text-sm font-semibold text-slate-900">

                  {project.creator?.name ?? 'Unknown'}

                </p>

              </div>

              <div>

                <p className="text-xs font-medium uppercase text-slate-500">
                  Total Tasks
                </p>

                <p className="mt-2 text-sm font-semibold text-slate-900">

                  {project.tasks_count}

                </p>

              </div>

            </div>

            {/* Information message */}

            <div className="flex items-start gap-3 rounded-lg border border-indigo-100 bg-indigo-50 p-4">

              <Info
                size={20}
                className="shrink-0 text-brand-600"
              />

              <div>

                <p className="text-sm font-semibold text-indigo-700">
                  Project updates
                </p>

                <p className="mt-1 text-xs leading-relaxed text-indigo-600">
                  Updating this project will not modify
                  its existing tasks, deadlines, statuses
                  or assigned team members.
                </p>

              </div>

            </div>

          </div>

          {/* Form actions */}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-6 py-5">

            <p className="text-xs text-slate-500">

              {isDirty
                ? 'You have unsaved changes.'
                : 'No changes made.'}

            </p>

            <div className="flex flex-wrap items-center gap-3">

              <button
                type="button"
                onClick={() =>
                  navigate(`/projects/${project.id}`)
                }
                disabled={isSubmitting}
                className="rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-60"
              >

                Cancel

              </button>

              <button
                type="submit"
                disabled={isSubmitting || !isDirty}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
              >

                {isSubmitting ? (

                  <>

                    <LoaderCircle
                      size={18}
                      className="animate-spin"
                    />

                    Saving Changes...

                  </>

                ) : (

                  <>

                    <Save size={18} />

                    Save Changes

                  </>

                )}

              </button>

            </div>

          </div>

        </form>

      </section>

    </div>
  )
}