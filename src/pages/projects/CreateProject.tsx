import { useState } from 'react'

import { Link, useNavigate } from 'react-router'
import { useQueryClient } from '@tanstack/react-query'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

import {
  FolderPlus,
  ArrowLeft,
  Save,
  LoaderCircle,
  AlertCircle,
  Info,
  Folder,
} from 'lucide-react'

import { toast } from 'sonner'

import { createProject } from '../../api/projects.api'
import { useAuth } from '../../hooks/useAuth'

import {
  getApiErrorMessage,
  getValidationErrors,
} from '../../utils/apiError'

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

export default function CreateProject() {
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
    },
  } = useForm<ProjectFormData>({
    resolver: zodResolver(projectSchema),

    defaultValues: {
      name: '',
      description: '',
    },
  })

  async function onSubmit(data: ProjectFormData) {
    setServerError(null)

    try {
      await createProject({
        name: data.name,
        description: data.description || null,
      })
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

      setServerError(
        getApiErrorMessage(error)
      )

      return
    }

    // Refresh affected project and dashboard caches

    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: ['projects', user?.id],
      }),

      queryClient.invalidateQueries({
        queryKey: ['dashboard', user?.id],
      }),
    ])

    toast.success('Project created successfully!')

    navigate('/projects', {
      replace: true,
    })
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">

      {/* Back navigation */}

      <Link
        to="/projects"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-brand-600"
      >

        <ArrowLeft size={17} />

        Back to Projects

      </Link>

      {/* Page heading */}

      <div className="flex items-start gap-4">

        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-brand-600">

          <FolderPlus size={29} />

        </div>

        <div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">

            Create Project

          </h1>

          <p className="mt-2 text-sm text-slate-500">

            Create a new project to organize tasks
            and manage your team's work.

          </p>

        </div>

      </div>

      {/* Project creation form */}

      <section className="rounded-xl border border-slate-200 bg-white shadow-sm">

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

            Fields marked with an asterisk (*) are required.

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
                placeholder="e.g. Website Redesign"
                disabled={isSubmitting}
                maxLength={255}
                aria-required="true"
                aria-invalid={!!errors.name}
                aria-describedby={
                  errors.name
                    ? 'name-error'
                    : 'name-hint'
                }
                {...register('name')}
                className={`w-full rounded-lg border bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-indigo-100 disabled:opacity-60 ${
                  errors.name
                    ? 'border-red-400'
                    : 'border-slate-300'
                }`}
              />

              {errors.name ? (

                <p
                  id="name-error"
                  className="mt-2 text-xs text-red-600"
                >

                  {errors.name.message}

                </p>

              ) : (

                <p
                  id="name-hint"
                  className="mt-2 text-xs text-slate-400"
                >

                  Choose a clear and descriptive project name.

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
                placeholder="Describe the project's objectives, scope and important details..."
                disabled={isSubmitting}
                aria-invalid={!!errors.description}
                aria-describedby={
                  errors.description
                    ? 'description-error'
                    : 'description-hint'
                }
                {...register('description')}
                className={`w-full resize-y rounded-lg border bg-white px-4 py-3 text-sm leading-relaxed text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-indigo-100 disabled:opacity-60 ${
                  errors.description
                    ? 'border-red-400'
                    : 'border-slate-300'
                }`}
              />

              {errors.description ? (

                <p
                  id="description-error"
                  className="mt-2 text-xs text-red-600"
                >

                  {errors.description.message}

                </p>

              ) : (

                <p
                  id="description-hint"
                  className="mt-2 text-xs text-slate-400"
                >

                  Provide additional context for your team members.

                </p>

              )}

            </div>

            {/* Project creator */}

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">

              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">

                Created By

              </p>

              <p className="mt-2 text-sm font-semibold text-slate-900">

                {user?.name}

              </p>

              <p className="mt-1 text-xs text-slate-500">

                {user?.email}

              </p>

            </div>

            {/* Information message */}

            <div className="flex items-start gap-3 rounded-lg border border-indigo-100 bg-indigo-50 p-4">

              <Info
                size={20}
                className="shrink-0 text-brand-600"
              />

              <div>

                <p className="text-sm font-semibold text-indigo-700">

                  What happens next?

                </p>

                <p className="mt-1 text-xs leading-relaxed text-indigo-600">

                  Once the project is created, you can add
                  tasks, assign team members, set deadlines
                  and monitor project progress.

                </p>

              </div>

            </div>

          </div>

          {/* Form actions */}

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-5">

            <button
              type="button"
              onClick={() => navigate('/projects')}
              disabled={isSubmitting}
              className="rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-100 disabled:opacity-60"
            >

              Cancel

            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
            >

              {isSubmitting ? (

                <>

                  <LoaderCircle
                    size={18}
                    className="animate-spin"
                  />

                  Creating Project...

                </>

              ) : (

                <>

                  <Save size={18} />

                  Create Project

                </>

              )}

            </button>

          </div>

        </form>

      </section>

    </div>
  )
}