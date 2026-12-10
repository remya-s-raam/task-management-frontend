import type { LucideIcon } from 'lucide-react'
import { AlertCircle } from 'lucide-react'

type StatCardColor =
  | 'indigo'
  | 'blue'
  | 'green'
  | 'red'
  | 'amber'
  | 'slate'

interface StatCardProps {
  title: string
  value: number | string
  icon: LucideIcon
  color?: StatCardColor
  description?: string
  isLoading?: boolean
  isError?: boolean
}

const colorStyles: Record<StatCardColor, string> = {
  indigo: 'bg-indigo-50 text-indigo-600',
  blue: 'bg-blue-50 text-blue-600',
  green: 'bg-emerald-50 text-emerald-600',
  red: 'bg-red-50 text-red-600',
  amber: 'bg-amber-50 text-amber-600',
  slate: 'bg-slate-100 text-slate-600',
}

export default function StatCard({
  title,
  value,
  icon: Icon,
  color = 'indigo',
  description,
  isLoading = false,
  isError = false,
}: StatCardProps) {
  return (
    <div
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
      aria-busy={isLoading}
    >

      {/* Card heading */}

      <div className="flex items-center justify-between gap-3">

        <p className="text-sm font-medium text-slate-500">
          {title}
        </p>

        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${colorStyles[color]}`}
        >

          <Icon size={22} aria-hidden="true" />

        </div>

      </div>

      {/* Statistics value */}

      <div className="mt-4" aria-live="polite">

        {isLoading ? (

          <div
            role="status"
            aria-label="Loading statistics"
            className="h-9 w-20 animate-pulse rounded-md bg-slate-200"
          />

        ) : isError ? (

          <div className="flex items-center gap-2 text-sm text-red-600">

            <AlertCircle size={18} />

            Unable to load

          </div>

        ) : (

          <p className="text-3xl font-bold tracking-tight text-slate-900">

            {typeof value === 'number'
              ? value.toLocaleString()
              : value}

          </p>

        )}

      </div>

      {/* Additional information */}

      {description && (

        <p className="mt-2 text-xs leading-relaxed text-slate-500">

          {description}

        </p>

      )}

    </div>
  )
}