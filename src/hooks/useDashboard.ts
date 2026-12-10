import {
  useQueries,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

import { getProjects } from '../api/projects.api'
import { getTasks } from '../api/tasks.api'

import { useAuth } from './useAuth'

import type { TaskStatus } from '../types/api'

const REFRESH_INTERVAL = 60_000

export function useDashboard() {
  const { user, isAuthenticated } = useAuth()

  const queryClient = useQueryClient()

  const enabled =
    isAuthenticated && user !== null

  const dashboardKey = [
    'dashboard',
    user?.id,
  ] as const

  // Retrieve recent projects and total project count

  const projectsQuery = useQuery({
    queryKey: [...dashboardKey, 'projects'],

    queryFn: () =>
      getProjects({
        page: 1,
        per_page: 5,
      }),

    enabled,
    staleTime: 30_000,
    refetchInterval: REFRESH_INTERVAL,
  })

  // Generate query options for each task status

  function taskStatusQuery(
    status: TaskStatus,
    perPage = 1
  ) {
    return {
      queryKey: [
        ...dashboardKey,
        'tasks',
        status,
        perPage,
      ],

      queryFn: () =>
        getTasks({
          status,
          page: 1,
          per_page: perPage,
        }),

      enabled,
      staleTime: 30_000,
      refetchInterval: REFRESH_INTERVAL,
    }
  }

  // Retrieve task statistics in parallel

  const [
    pendingQuery,
    inProgressQuery,
    doneQuery,
    overdueQuery,
    closedQuery,
  ] = useQueries({
    queries: [
      taskStatusQuery('PENDING'),
      taskStatusQuery('IN_PROGRESS'),
      taskStatusQuery('DONE'),
      taskStatusQuery('OVERDUE', 5),
      taskStatusQuery('CLOSED'),
    ],
  })

  // Calculate counts using API pagination totals

  const totalProjects =
    projectsQuery.data?.pagination.total ?? null

  const pendingTasks =
    pendingQuery.data?.pagination.total ?? null

  const inProgressTasks =
    inProgressQuery.data?.pagination.total ?? null

  const completedTasks =
    doneQuery.data?.pagination.total ?? null

  const overdueTasks =
    overdueQuery.data?.pagination.total ?? null

  const closedTasks =
    closedQuery.data?.pagination.total ?? null

  const activeTasks =
    pendingTasks !== null &&
    inProgressTasks !== null
      ? pendingTasks + inProgressTasks
      : null

  const totalTasks =
    activeTasks !== null &&
    completedTasks !== null &&
    overdueTasks !== null &&
    closedTasks !== null
      ? activeTasks +
        completedTasks +
        overdueTasks +
        closedTasks
      : null

  // Calculate completion percentage

  const completionRate =
    totalTasks !== null &&
    completedTasks !== null
      ? totalTasks > 0
        ? Math.round(
            (completedTasks / totalTasks) * 100
          )
        : 0
      : null

  // Combined query states

  const allQueries = [
    projectsQuery,
    pendingQuery,
    inProgressQuery,
    doneQuery,
    overdueQuery,
    closedQuery,
  ]

  const isLoading = allQueries.some(
    (query) => query.isPending
  )

  const isFetching = allQueries.some(
    (query) => query.isFetching
  )

  const isError = allQueries.some(
    (query) => query.isError
  )

  // Refresh all dashboard data manually

  async function refreshDashboard(): Promise<void> {
    await queryClient.invalidateQueries({
      queryKey: dashboardKey,
    })
  }

  return {
    stats: {
      totalProjects,
      totalTasks,
      activeTasks,
      pendingTasks,
      inProgressTasks,
      completedTasks,
      overdueTasks,
      closedTasks,
      completionRate,
    },

    recentProjects:
      projectsQuery.data?.items ?? [],

    recentOverdueTasks:
      overdueQuery.data?.items ?? [],

    projectsQuery,
    pendingQuery,
    inProgressQuery,
    doneQuery,
    overdueQuery,
    closedQuery,

    isLoading,
    isFetching,
    isError,

    refreshDashboard,
  }
}