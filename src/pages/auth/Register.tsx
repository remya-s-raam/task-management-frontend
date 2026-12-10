import { useState } from 'react'

import {
  Link,
  Navigate,
  useNavigate,
} from 'react-router'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

import {
  Layers3,
  UserRound,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  LoaderCircle,
  AlertCircle,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react'

import { toast } from 'sonner'

import { useAuth } from '../../hooks/useAuth'

import {
  getApiErrorMessage,
  getValidationErrors,
} from '../../utils/apiError'

const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Please enter your full name.')
      .max(255, 'Name is too long.'),

    email: z
      .string()
      .trim()
      .min(1, 'Email address is required.')
      .email('Please enter a valid email address.')
      .max(255, 'Email address is too long.'),

    password: z
      .string()
      .min(12, 'Password must contain at least 12 characters.')
      .refine(
        (value) =>
          new TextEncoder().encode(value).length <= 72,
        'Password must not exceed 72 bytes.'
      ),

    password_confirmation: z
      .string()
      .min(1, 'Please confirm your password.'),
  })
  .refine(
    (data) =>
      data.password === data.password_confirmation,
    {
      message: 'Passwords do not match.',
      path: ['password_confirmation'],
    }
  )

type RegisterFormData = z.infer<typeof registerSchema>

const inputClass =
  'w-full rounded-lg border border-slate-300 bg-white py-3 pl-11 pr-12 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-indigo-100 aria-invalid:border-red-400 disabled:opacity-60'

export default function Register() {
  const {
    register: registerAccount,
    refreshUser,
    isAuthenticated,
    isLoading,
  } = useAuth()

  const navigate = useNavigate()

  const [showPassword, setShowPassword] =
    useState(false)

  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false)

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
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),

    defaultValues: {
      name: '',
      email: '',
      password: '',
      password_confirmation: '',
    },
  })

  async function onSubmit(data: RegisterFormData) {
    setServerError(null)

    try {
      await registerAccount(data)
    } catch (error) {
      const validationErrors =
        getValidationErrors(error)

      const fields: Array<keyof RegisterFormData> = [
        'name',
        'email',
        'password',
        'password_confirmation',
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

    toast.success('Account created successfully!')

    try {
      await refreshUser()
    } catch {
      toast.warning(
        'Account created, but the session could not be verified.'
      )
    }

    navigate('/login', {
      replace: true,
    })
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
    return <Navigate to="/dashboard" replace />
  }

  return (
    <main className="grid min-h-screen bg-white lg:grid-cols-2">

      {/* Left branding panel */}

      <section className="relative hidden overflow-hidden bg-slate-900 p-12 text-white lg:flex lg:flex-col lg:justify-between xl:p-16">

        <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-indigo-600/20 blur-3xl" />

        <div className="pointer-events-none absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-blue-600/10 blur-3xl" />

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

            Start your productivity journey

          </div>

          <h1 className="text-4xl font-bold leading-tight tracking-tight xl:text-5xl">

            Work smarter.
            <br />

            <span className="text-indigo-400">
              Achieve more.
            </span>

          </h1>

          <p className="mt-6 max-w-md text-base leading-relaxed text-slate-400">

            Join TaskFlow and manage your projects,
            track deadlines and collaborate with
            your team in one organized workspace.

          </p>

          <div className="mt-10 space-y-5">

            {[
              'Access your assigned projects and tasks',
              'Track progress and important deadlines',
              'Stay organized with real-time task updates',
              'Secure and controlled account access',
            ].map((feature) => (

              <div
                key={feature}
                className="flex items-center gap-3"
              >

                <CheckCircle2
                  size={21}
                  className="shrink-0 text-indigo-400"
                />

                <span className="text-sm text-slate-300">
                  {feature}
                </span>

              </div>

            ))}

          </div>

        </div>

        <p className="relative text-xs text-slate-500">

          © {new Date().getFullYear()} TaskFlow.
          All rights reserved.

        </p>

      </section>

      {/* Right registration panel */}

      <section className="flex items-center justify-center px-6 py-12 sm:px-12">

        <div className="w-full max-w-md">

          {/* Mobile branding */}

          <div className="mb-8 flex items-center gap-3 lg:hidden">

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-600 text-white">
              <Layers3 size={25} />
            </div>

            <span className="text-xl font-bold">
              TaskFlow
            </span>

          </div>

          <div className="mb-8">

            <h2 className="text-3xl font-bold tracking-tight text-slate-900">
              Create your account
            </h2>

            <p className="mt-3 text-sm text-slate-500">
              Get started with your TaskFlow workspace.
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

            {/* Full name */}

            <div>

              <label
                htmlFor="name"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Full name
              </label>

              <div className="relative">

                <UserRound
                  size={19}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Enter your full name"
                  disabled={isSubmitting}
                  aria-invalid={!!errors.name}
                  aria-describedby={
                    errors.name ? 'name-error' : undefined
                  }
                  {...register('name')}
                  className={inputClass}
                />

              </div>

              {errors.name && (
                <p
                  id="name-error"
                  className="mt-2 text-xs text-red-600"
                >
                  {errors.name.message}
                </p>
              )}

            </div>

            {/* Email address */}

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
                    errors.email ? 'email-error' : undefined
                  }
                  {...register('email')}
                  className={inputClass}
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

            {/* Password */}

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
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Create a strong password"
                  disabled={isSubmitting}
                  aria-invalid={!!errors.password}
                  aria-describedby={
                    errors.password
                      ? 'password-error password-hint'
                      : 'password-hint'
                  }
                  {...register('password')}
                  className={inputClass}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={
                    showPassword ? 'Hide password' : 'Show password'
                  }
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >

                  {showPassword
                    ? <EyeOff size={19} />
                    : <Eye size={19} />}

                </button>

              </div>

              <p
                id="password-hint"
                className="mt-2 text-xs text-slate-500"
              >
                Use at least 12 characters.
              </p>

              {errors.password && (
                <p
                  id="password-error"
                  className="mt-2 text-xs text-red-600"
                >
                  {errors.password.message}
                </p>
              )}

            </div>

            {/* Confirm password */}

            <div>

              <label
                htmlFor="password_confirmation"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Confirm password
              </label>

              <div className="relative">

                <LockKeyhole
                  size={19}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="password_confirmation"
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Confirm your password"
                  disabled={isSubmitting}
                  aria-invalid={!!errors.password_confirmation}
                  aria-describedby={
                    errors.password_confirmation
                      ? 'confirmation-error'
                      : undefined
                  }
                  {...register('password_confirmation')}
                  className={inputClass}
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  aria-label={
                    showConfirmPassword
                      ? 'Hide password confirmation'
                      : 'Show password confirmation'
                  }
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >

                  {showConfirmPassword
                    ? <EyeOff size={19} />
                    : <Eye size={19} />}

                </button>

              </div>

              {errors.password_confirmation && (
                <p
                  id="confirmation-error"
                  className="mt-2 text-xs text-red-600"
                >
                  {errors.password_confirmation.message}
                </p>
              )}

            </div>

            {/* Account information */}

            <div className="flex items-start gap-3 rounded-lg border border-indigo-100 bg-indigo-50 p-3">

              <ShieldCheck
                size={19}
                className="shrink-0 text-brand-600"
              />

              <p className="text-xs leading-relaxed text-indigo-700">

                Your account will be created with standard
                user permissions.

              </p>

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

                  Creating account...

                </>

              ) : (

                <>

                  Create account

                  <ArrowRight size={18} />

                </>

              )}

            </button>

          </form>

          <p className="mt-7 text-center text-sm text-slate-500">

            Already have an account?{' '}

            <Link
              to="/login"
              className="font-semibold text-brand-600 hover:text-brand-700 hover:underline"
            >

              Sign in

            </Link>

          </p>

          <div className="mt-8 flex items-center justify-center gap-2 border-t border-slate-100 pt-6 text-xs text-slate-400">

            <ShieldCheck size={16} />

            Secure account registration

          </div>

        </div>

      </section>

    </main>
  )
}