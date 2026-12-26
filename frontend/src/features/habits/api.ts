import { apiRequest } from '@/lib/apiClient'
import type { Habit, HabitInput, HabitMonth, HabitStats, HabitYear } from './types'

const json = (body: unknown) => JSON.stringify(body)

export const habitsApi = {
  list: () => apiRequest<Habit[]>('/habits?includeArchived=true'),
  month: (month: string) =>
    apiRequest<HabitMonth>(`/habits/month?${new URLSearchParams({ month })}`),
  year: (year: number) => apiRequest<HabitYear>(`/habits/year?year=${year}`),
  stats: (id: string) => apiRequest<HabitStats>(`/habits/${id}/stats`),
  create: (input: HabitInput) =>
    apiRequest<Habit>('/habits', { method: 'POST', body: json(input) }),
  createStarters: () => apiRequest<Habit[]>('/habits/starters', { method: 'POST' }),
  update: (id: string, patch: Partial<HabitInput>) =>
    apiRequest<Habit>(`/habits/${id}`, { method: 'PATCH', body: json(patch) }),
  archive: (id: string) => apiRequest<Habit>(`/habits/${id}/archive`, { method: 'POST' }),
  restore: (id: string) => apiRequest<Habit>(`/habits/${id}/restore`, { method: 'POST' }),
  remove: (id: string) => apiRequest<void>(`/habits/${id}`, { method: 'DELETE' }),
  reorder: (ids: string[]) =>
    apiRequest<void>('/habits/order', { method: 'PUT', body: json({ ids }) }),
  setDone: (id: string, date: string, done: boolean) =>
    apiRequest<void>(`/habits/${id}/logs/${date}`, { method: done ? 'PUT' : 'DELETE' }),
}
