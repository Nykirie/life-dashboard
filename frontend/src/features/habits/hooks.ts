import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { DASHBOARD_KEY } from '@/features/dashboard/hooks'
import type { Dashboard } from '@/features/dashboard/types'
import { habitsApi } from './api'
import { toggleInDashboard, toggleInMonth } from './optimistic'
import type { Toggle } from './optimistic'
import type { HabitInput, HabitMonth } from './types'

export const HABITS_KEY = ['habits'] as const
const TOGGLE_KEY = ['habit-toggle'] as const

export const useHabits = () =>
  useQuery({ queryKey: [...HABITS_KEY, 'list'], queryFn: habitsApi.list })

export const habitMonth = (month: string) => ({
  queryKey: [...HABITS_KEY, 'month', month],
  queryFn: () => habitsApi.month(month),
})
export const useHabitMonth = (month: string) => useQuery(habitMonth(month))

export const habitYear = (year: number) => ({
  queryKey: [...HABITS_KEY, 'year', year],
  queryFn: () => habitsApi.year(year),
})
export const useHabitYear = (year: number) => useQuery(habitYear(year))

export const useHabitStats = (id: string) =>
  useQuery({ queryKey: [...HABITS_KEY, 'stats', id], queryFn: () => habitsApi.stats(id) })

function useRefreshHabits() {
  const queryClient = useQueryClient()
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: HABITS_KEY }),
      queryClient.invalidateQueries({ queryKey: DASHBOARD_KEY }),
    ])
}

/** Checks or unchecks a habit. The screen changes at once and goes back if the server refuses. */
export function useToggleHabit() {
  const queryClient = useQueryClient()
  const refresh = useRefreshHabits()
  const apply = (toggle: Toggle) => {
    queryClient.setQueriesData<Dashboard>(
      { queryKey: DASHBOARD_KEY },
      (data) => data && toggleInDashboard(data, toggle),
    )
    queryClient.setQueriesData<HabitMonth>(
      { queryKey: [...HABITS_KEY, 'month'] },
      (data) => data && toggleInMonth(data, toggle),
    )
  }
  return useMutation({
    mutationKey: TOGGLE_KEY,
    mutationFn: ({ id, date, done }: Toggle) => habitsApi.setDone(id, date, done),
    onMutate: async (toggle) => {
      await Promise.all([
        queryClient.cancelQueries({ queryKey: DASHBOARD_KEY }),
        queryClient.cancelQueries({ queryKey: HABITS_KEY }),
      ])
      apply(toggle)
    },
    onError: (_error, toggle) => apply({ ...toggle, done: !toggle.done }),
    // While several checks are on their way only the last one reloads, so none of them flickers.
    onSettled: () =>
      queryClient.isMutating({ mutationKey: TOGGLE_KEY }) === 1 ? refresh() : undefined,
  })
}

export function useHabitMutations() {
  const onSuccess = useRefreshHabits()
  return {
    create: useMutation({ mutationFn: (input: HabitInput) => habitsApi.create(input), onSuccess }),
    createStarters: useMutation({ mutationFn: () => habitsApi.createStarters(), onSuccess }),
    update: useMutation({
      mutationFn: ({ id, patch }: { id: string; patch: Partial<HabitInput> }) =>
        habitsApi.update(id, patch),
      onSuccess,
    }),
    archive: useMutation({ mutationFn: (id: string) => habitsApi.archive(id), onSuccess }),
    restore: useMutation({ mutationFn: (id: string) => habitsApi.restore(id), onSuccess }),
    remove: useMutation({ mutationFn: (id: string) => habitsApi.remove(id), onSuccess }),
    reorder: useMutation({ mutationFn: (ids: string[]) => habitsApi.reorder(ids), onSuccess }),
  }
}
