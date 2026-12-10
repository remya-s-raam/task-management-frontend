import { useState } from 'react'

import {
  Link,
  Navigate,
  useLocation,
  useNavigate,
} from 'react-router'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

import {
  Layers3,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  LoaderCircle,
  AlertCircle,
  ShieldCheck,
  CheckCircle2,
  CalendarClock,
  LayoutDashboard,
} from 'lucide-react'

import { toast } from 'sonner'

import { useAuth } from '../../hooks/useAuth'

import {
  getApiErrorMessage,
  getValidationErrors,
} from '../../utils/apiError'

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Email address is required.')
    .email('Please enter a valid email address.'),

  password: z
    .string()
    .min(1, 'Password is required.'),
})

type LoginFormData = z.infer<typeof loginSchema>

export default function Login() {
  const {
    login,
    isAuthenticated,
    isLoading,
  } = useAuth()

  const navigate = useNavigate()
  const location = useLocation()

  const [showPassword, setShowPassword] =
    useState(false)

  const [serverError, setServerError] =
    useState<string | null>(null)

  const previousLocation = location.state?.from

  const redirectTo =
    typeof previousLocation?.pathname === 'string' &&
    previousLocation.pathname.startsWith('/') &&
    !previousLocation.pathname.startsWith('//') &&
    !['/login', '/register'].includes(
      previousLocation.pathname
    )
      ? previousLocation.pathname +
        (previousLocation.search ?? '') +
        (previousLocation.hash ?? '')
      : '/dashboard'

  const {
    register,
    handleSubmit,
    setError,
    formState: {
      errors,
      isSubmitting,
    },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),

    defaultValues: {
      email: '',
      password: '',
    },
  })

  async function onSubmit(data: LoginFormData) {
    setServerError(null)

    try {
      const user = await login(data)

      toast.success(`Welcome back, ${user.name}!`)

      navigate(redirectTo, {
        replace: true,
      })

    } catch (error) {
      const validationErrors =
        getValidationErrors(error)

      if (validationErrors.email?.length) {
        setError('email', {
          type: 'server',
          message: validationErrors.email[0],
        })
      }

      if (validationErrors.password?.length) {
        setError('password', {
          type: 'server',
          message: validationErrors.password[0],
        })
      }

      setServerError(
        getApiErrorMessage(error)
      )
    }
  }

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">

        <LoaderCircle
          size={36}
          className="animate-spin text-brand-600"
          aria-label="Checking session"
        />

      </main>
    )
  }

  if (isAuthenticated) {
    return (
      <Navigate
        to={redirectTo}
        replace
      />
    )
  }

  return (
    <main className="grid min-h-screen bg-white lg:grid-cols-2">

      {/* Left branding panel */}

      <section className="relative hidden overflow-hidden bg-slate-900 p-12 text-white lg:flex lg:flex-col lg:justify-between xl:p-16">

        <div
          className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-indigo-600/20 blur-3xl"
        />

        <div
          className="pointer-events-none absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-blue-600/10 blur-3xl"
        />

        <div className="relative flex items-center gap-3">

          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-600">

            <Layers3 size={27} />

          </div>

          <span className="text-2xl font-bold tracking-tight">
            TaskFlow
          </span>

        </div>

        <div className="relative max-w-xl">

          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-400/20 bg-indigo-400/10 px-4 py-2 text-xs font-medium text-indigo-300">

            <CheckCircle2 size={15} />

            Your productivity workspace

          </div>

          <h1 className="text-4xl font-bold leading-tight tracking-tight xl:text-5xl">

            Manage projects.
            <br />

            <span className="text-indigo-400">
              Deliver results.
            </span>

          </h1>

          <p className="mt-6 max-w-md text-base leading-relaxed text-slate-400">

            Organize your projects, collaborate with your
            team, manage deadlines and keep every task
            moving forward.

          </p>

          <div className="mt-10 space-y-5">

            <div className="flex items-center gap-4">

              <div className="rounded-lg bg-white/5 p-3 text-indigo-400">

                <LayoutDashboard size={23} />

              </div>

              <div>

                <p className="text-sm font-semibold">
                  Centralized project management
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  Everything your team needs in one place.
                </p>

              </div>

            </div>

            <div className="flex items-center gap-4">

              <div className="rounded-lg bg-white/5 p-3 text-indigo-400">

                <CalendarClock size={23} />

              </div>

              <div>

                <p className="text-sm font-semibold">
                  Automatic deadline tracking
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  Stay informed about overdue tasks.
                </p>

              </div>

            </div>

            <div className="flex items-center gap-4">

              <div className="rounded-lg bg-white/5 p-3 text-indigo-400">

                <ShieldCheck size={23} />

              </div>

              <div>

                <p className="text-sm font-semibold">
                  Secure role-based access
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  The right access for every team member.
                </p>

              </div>

            </div>

          </div>

        </div>

        <p className="relative text-xs text-slate-500">

          © {new Date().getFullYear()} TaskFlow.
          All rights reserved.

        </p>

      </section>

      {/* Right login panel */}

      <section className="flex items-center justify-center px-6 py-12 sm:px-12">

        <div className="w-full max-w-md">

          {/* Mobile branding */}

          <div className="mb-10 flex items-center gap-3 lg:hidden">

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-600 text-white">

              <Layers3 size={25} />

            </div>

            <span className="text-xl font-bold">
              TaskFlow
            </span>

          </div>

          <div className="mb-8">

            <h2 className="text-3xl font-bold tracking-tight text-slate-900">

              Welcome back

            </h2>

            <p className="mt-3 text-sm text-slate-500">

              Sign in to your account to manage
              your projects and tasks.

            </p>

          </div>

          {serverError && (

            <div
              role="alert"
              className="mb-6 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >

              <AlertCircle
                size={19}
                className="shrink-0"
              />

              <span>{serverError}</span>

            </div>

          )}

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-5"
            noValidate
          >

            {/* Email field */}

            <div>

              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-slate-700"
              >

                Email address

              </label>

              <div className="relative">

                <Mail
                  size={19}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="Enter your email address"
                  disabled={isSubmitting}
                  aria-invalid={!!errors.email}
                  aria-describedby={
                    errors.email
                      ? 'email-error'
                      : undefined
                  }
                  {...register('email')}
                  className={`w-full rounded-lg border bg-white py-3 pl-11 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-indigo-100 ${
                    errors.email
                      ? 'border-red-400'
                      : 'border-slate-300'
                  }`}
                />

              </div>

              {errors.email && (

                <p
                  id="email-error"
                  className="mt-2 text-xs text-red-600"
                >

                  {errors.email.message}

                </p>

              )}

            </div>

            {/* Password field */}

            <div>

              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium text-slate-700"
              >

                Password

              </label>

              <div className="relative">

                <LockKeyhole
                  size={19}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="password"
                  type={
                    showPassword
                      ? 'text'
                      : 'password'
                  }
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  disabled={isSubmitting}
                  aria-invalid={!!errors.password}
                  aria-describedby={
                    errors.password
                      ? 'password-error'
                      : undefined
                  }
                  {...register('password')}
                  className={`w-full rounded-lg border bg-white py-3 pl-11 pr-12 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-indigo-100 ${
                    errors.password
                      ? 'border-red-400'
                      : 'border-slate-300'
                  }`}
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword(!showPassword)
                  }
                  aria-label={
                    showPassword
                      ? 'Hide password'
                      : 'Show password'
                  }
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >

                  {showPassword
                    ? <EyeOff size={19} />
                    : <Eye size={19} />}

                </button>

              </div>

              {errors.password && (

                <p
                  id="password-error"
                  className="mt-2 text-xs text-red-600"
                >

                  {errors.password.message}

                </p>

              )}

            </div>

            {/* Submit button */}

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand-600 px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 focus-visible:ring-4 focus-visible:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-60"
            >

              {isSubmitting ? (

                <>

                  <LoaderCircle
                    size={19}
                    className="animate-spin"
                  />

                  Signing in...

                </>

              ) : (

                <>

                  Sign in

                  <ArrowRight size={18} />

                </>

              )}

            </button>

          </form>

          <p className="mt-7 text-center text-sm text-slate-500">

            Don't have an account?{' '}

            <Link
              to="/register"
              className="font-semibold text-brand-600 hover:text-brand-700 hover:underline"
            >

              Create an account

            </Link>

          </p>

          <div className="mt-10 flex items-center justify-center gap-2 border-t border-slate-100 pt-6 text-xs text-slate-400">

            <ShieldCheck size={16} />

            Secure session authentication

          </div>

        </div>

      </section>

    </main>
  )
}