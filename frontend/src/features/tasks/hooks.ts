import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { categoriesApi, tasksApi } from './api'
import type { CategoryKind, TaskInput, TaskPatch } from './types'

export const TASKS_KEY = ['tasks'] as const
export const CATEGORIES_KEY = ['categories'] as const

export const useTasksRange = (from: string, to: string, enabled = true) =>
  useQuery({
    queryKey: [...TASKS_KEY, 'range', from, to],
    queryFn: () => tasksApi.range(from, to),
    enabled,
  })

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

/** All task mutations refresh every task list and the category usage counts. */
export function useTaskMutations() {
  const queryClient = useQueryClient()
  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: TASKS_KEY }),
      queryClient.invalidateQueries({ queryKey: CATEGORIES_KEY }),
    ])

  return {
    create: useMutation({
      mutationFn: (input: TaskInput) => tasksApi.create(input),
      onSuccess: refresh,
    }),
    update: useMutation({
      mutationFn: ({ id, patch }: { id: string; patch: TaskPatch }) => tasksApi.update(id, patch),
      onSuccess: refresh,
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
