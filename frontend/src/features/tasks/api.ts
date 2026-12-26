import { apiRequest } from '@/lib/apiClient'
import type { Category, CategoryInput, CategoryKind, Task, TaskInput, TaskPatch } from './types'

const json = (body: unknown) => JSON.stringify(body)

export const tasksApi = {
  range: (from: string, to: string) =>
    apiRequest<Task[]>(`/tasks?${new URLSearchParams({ from, to })}`),
  inbox: () => apiRequest<Task[]>('/tasks/inbox'),
  overdue: (date: string) => apiRequest<Task[]>(`/tasks/overdue?${new URLSearchParams({ date })}`),
  create: (input: TaskInput) => apiRequest<Task>('/tasks', { method: 'POST', body: json(input) }),
  update: (id: string, patch: TaskPatch) =>
    apiRequest<Task>(`/tasks/${id}`, { method: 'PATCH', body: json(patch) }),
  moveToToday: (id: string) => apiRequest<Task>(`/tasks/${id}/move-to-today`, { method: 'POST' }),
  duplicate: (id: string) => apiRequest<Task>(`/tasks/${id}/duplicate`, { method: 'POST' }),
  remove: (id: string) => apiRequest<void>(`/tasks/${id}`, { method: 'DELETE' }),
}

export const categoriesApi = {
  list: (kind: CategoryKind) =>
    apiRequest<Category[]>(`/categories?${new URLSearchParams({ kind })}`),
  create: (input: CategoryInput) =>
    apiRequest<Category>('/categories', { method: 'POST', body: json(input) }),
  update: (id: string, patch: Partial<Pick<CategoryInput, 'name' | 'color' | 'event'>>) =>
    apiRequest<Category>(`/categories/${id}`, { method: 'PATCH', body: json(patch) }),
  remove: (id: string) => apiRequest<void>(`/categories/${id}`, { method: 'DELETE' }),
  reorder: (kind: CategoryKind, ids: string[]) =>
    apiRequest<void>('/categories/order', { method: 'PUT', body: json({ kind, ids }) }),
}
