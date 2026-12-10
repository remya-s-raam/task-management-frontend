import {
  ChartPie,
  AlertCircle,
  RefreshCw,
} from 'lucide-react'

interface TaskStatusOverviewProps {
  pending: number | null
  inProgress: number | null
  completed: number | null
  overdue: number | null
  closed: number | null
  total: number | null
  completionRate: number | null
  isLoading?: boolean
  isError?: boolean
  onRetry?: () => void
}

export default function TaskStatusOverview({
  pending,
  inProgress,
  completed,
  overdue,
  closed,
  total,
  completionRate,
  isLoading = false,
  isError = false,
  onRetry,
}: TaskStatusOverviewProps) {

  const statuses = [
    {
      label: 'Pending',
      count: pending,
      color: 'bg-amber-500',
      textColor: 'text-amber-600',
    },
    {
      label: 'In Progress',
      count: inProgress,
      color: 'bg-blue-500',
      textColor: 'text-blue-600',
    },
    {
      label: 'Completed',
      count: completed,
      color: 'bg-emerald-500',
      textColor: 'text-emerald-600',
    },
    {
      label: 'Overdue',
      count: overdue,
      color: 'bg-red-500',
      textColor: 'text-red-600',
    },
    {
      label: 'Closed',
      count: closed,
      color: 'bg-slate-400',
      textColor: 'text-slate-600',
    },
  ]

  function getPercentage(
    count: number | null
  ): number {
    if (
      count === null ||
      total === null ||
      total <= 0
    ) {
      return 0
    }

    return Math.min(
      100,
      Math.max(0, (count / total) * 100)
    )
  }

  const hasMissingData =
    total === null ||
    completionRate === null ||
    statuses.some((status) => status.count === null)

  return (
    <section
      className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
      aria-busy={isLoading}
    >

      {/* Section heading */}

      <div className="flex items-center gap-3">

        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-brand-600">

          <ChartPie size={22} aria-hidden="true" />

        </div>

        <div>

          <h2 className="text-lg font-semibold text-slate-900">
            Task Status Overview
          </h2>

          <p className="mt-0.5 text-xs text-slate-500">
            Distribution of all accessible tasks
          </p>

        </div>

      </div>

      {/* Loading state */}

      {isLoading ? (

        <div
          role="status"
          aria-label="Loading task statistics"
          className="mt-7 space-y-6"
        >

          {Array.from({ length: 5 }).map((_, index) => (

            <div
              key={index}
              className="animate-pulse"
            >

              <div className="mb-2 flex justify-between">

                <div className="h-4 w-24 rounded bg-slate-200" />

                <div className="h-4 w-10 rounded bg-slate-200" />

              </div>

              <div className="h-2.5 rounded-full bg-slate-100" />

            </div>

          ))}

        </div>

      ) : isError || hasMissingData ? (

        /* Error state */

        <div
          role="alert"
          className="mt-6 rounded-lg border border-red-100 bg-red-50 p-5 text-center"
        >

          <AlertCircle
            size={30}
            className="mx-auto text-red-500"
          />

          <p className="mt-3 text-sm font-semibold text-red-700">
            Unable to load task statistics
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

              <RefreshCw size={14} />

              Try Again

            </button>

          )}

        </div>

      ) : (

        <>

          {/* Completion summary */}

          <div className="mt-6 rounded-xl border border-indigo-100 bg-indigo-50 p-5">

            <div className="flex items-center justify-between gap-4">

              <div>

                <p className="text-sm font-medium text-indigo-700">
                  Overall Completion Rate
                </p>

                <p className="mt-1 text-xs text-indigo-500">
                  {completed} of {total} tasks completed
                </p>

              </div>

              <p className="text-3xl font-bold tracking-tight text-indigo-700">

                {completionRate}%

              </p>

            </div>

            <div
              role="progressbar"
              aria-label="Overall completion rate"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={completionRate ?? 0}
              className="mt-4 h-2.5 overflow-hidden rounded-full bg-indigo-200"
            >

              <div
                className="h-full rounded-full bg-brand-600 transition-all duration-500"
                style={{
                  width: `${completionRate ?? 0}%`,
                }}
              />

            </div>

          </div>

          {/* Individual task statuses */}

          <div className="mt-7 space-y-5">

            {statuses.map((status) => {

              const percentage =
                getPercentage(status.count)

              return (

                <div key={status.label}>

                  <div className="mb-2 flex items-center justify-between gap-3">

                    <div className="flex items-center gap-2">

                      <span
                        aria-hidden="true"
                        className={`h-2.5 w-2.5 rounded-full ${status.color}`}
                      />

                      <span className="text-sm font-medium text-slate-700">

                        {status.label}

                      </span>

                    </div>

                    <div className="flex items-center gap-3">

                      <span
                        className={`text-sm font-semibold ${status.textColor}`}
                      >

                        {status.count}

                      </span>

                      <span className="w-12 text-right text-xs text-slate-400">

                        {percentage.toFixed(1)}%

                      </span>

                    </div>

                  </div>

                  <div
                    role="progressbar"
                    aria-label={`${status.label} tasks`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Number(
                      percentage.toFixed(1)
                    )}
                    className="h-2.5 overflow-hidden rounded-full bg-slate-100"
                  >

                    <div
                      className={`h-full rounded-full transition-all duration-500 ${status.color}`}
                      style={{
                        width: `${percentage}%`,
                      }}
                    />

                  </div>

                </div>

              )
            })}

          </div>

          {/* Empty state */}

          {total === 0 && (

            <p className="mt-6 text-center text-sm text-slate-500">
              No tasks have been created or assigned yet.
            </p>

          )}

          {/* Total tasks */}

          <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-5">

            <span className="text-sm font-medium text-slate-500">
              Total Tasks
            </span>

            <span className="text-lg font-bold text-slate-900">

              {total?.toLocaleString()}

            </span>

          </div>

        </>

      )}

    </section>
  )
}