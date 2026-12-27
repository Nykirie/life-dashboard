import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { DASHBOARD_KEY } from '@/features/dashboard/hooks'
import type { Dashboard } from '@/features/dashboard/types'
import { categoriesApi, tasksApi } from './api'
import { plainTask } from './types'
import type { CategoryKind, Task, TaskInput, TaskPatch } from './types'

export const TASKS_KEY = ['tasks'] as const
export const CATEGORIES_KEY = ['categories'] as const

export const tasksRange = (from: string, to: string) => ({
  queryKey: [...TASKS_KEY, 'range', from, to],
  queryFn: () => tasksApi.range(from, to),
})
export const useTasksRange = (from: string, to: string, enabled = true) =>
  useQuery({ ...tasksRange(from, to), enabled })

export const useInbox = (enabled = true) =>
  useQuery({ queryKey: [...TASKS_KEY, 'inbox'], queryFn: tasksApi.inbox, enabled })

export const useOverdue = (date: string, enabled = true) =>
  useQuery({
    queryKey: [...TASKS_KEY, 'overdue', date],
    queryFn: () => tasksApi.overdue(date),
    enabled,
  })

export const useCategories = (kind: CategoryKind = 'TASK') =>
  useQuery({
    queryKey: [...CATEGORIES_KEY, kind],
    queryFn: () => categoriesApi.list(kind),
    staleTime: 60_000,
  })

/** All task mutations refresh every task list, the home screen and the category usage counts. */
export function useTaskMutations() {
  const queryClient = useQueryClient()
  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: TASKS_KEY }),
      queryClient.invalidateQueries({ queryKey: CATEGORIES_KEY }),
      queryClient.invalidateQueries({ queryKey: DASHBOARD_KEY }),
    ])
  /** Shows a change at once; the reload after the answer confirms it or puts the old values back. */
  const applyPatch = (id: string, patch: TaskPatch) => {
    const change = (tasks: Task[]) => tasks.map((x) => (x.id === id ? { ...x, ...patch } : x))
    queryClient.setQueriesData<Task[]>({ queryKey: TASKS_KEY }, (data) => data && change(data))
    queryClient.setQueriesData<Dashboard>(
      { queryKey: DASHBOARD_KEY },
      (data) =>
        data && {
          ...data,
          overdue: change(data.overdue),
          today: change(data.today),
          thisWeek: change(data.thisWeek),
          thisMonth: change(data.thisMonth),
        },
    )
  }

  return {
    create: useMutation({
      mutationFn: (input: TaskInput) => tasksApi.create(input),
      onSuccess: refresh,
    }),
    update: useMutation({
      mutationFn: ({ id, patch }: { id: string; patch: TaskPatch }) => tasksApi.update(id, patch),
      onMutate: async ({ id, patch }) => {
        await Promise.all([
          queryClient.cancelQueries({ queryKey: TASKS_KEY }),
          queryClient.cancelQueries({ queryKey: DASHBOARD_KEY }),
        ])
        applyPatch(id, patch)
      },
      onSettled: refresh,
    }),
    /** One after another, so that a failure leaves the rest as they were. */
    reschedule: useMutation({
      mutationFn: async (changes: { id: string; patch: TaskPatch }[]) => {
        for (const { id, patch } of changes) await tasksApi.update(id, patch)
      },
      onSettled: refresh,
    }),
    /** Tasks without a day, in the order in which they are written. */
    createMany: useMutation({
      mutationFn: async (input: { titles: string[]; onCreated: (done: number) => void }) => {
        for (const [i, title] of input.titles.entries()) {
          await tasksApi.create(plainTask(title, 'NONE', null))
          input.onCreated(i + 1)
        }
      },
      onSettled: refresh,
    }),
    remove: useMutation({ mutationFn: (id: string) => tasksApi.remove(id), onSuccess: refresh }),
    duplicate: useMutation({
      mutationFn: (id: string) => tasksApi.duplicate(id),
      onSuccess: refresh,
    }),
    moveToToday: useMutation({
      mutationFn: (id: string) => tasksApi.moveToToday(id),
      onSuccess: refresh,
    }),
  }
}
