import type { Goal } from '@/features/goals/api'
import type { Habit } from '@/features/habits/types'
import { apiRequest } from '@/lib/apiClient'

export const TEXT_FIELDS = ['highlights', 'challenges', 'reflection'] as const
export type ReflectionText = Record<(typeof TEXT_FIELDS)[number], string>

export interface Reflection {
  /** yyyy-MM */
  month: string
  text: ReflectionText
  summary: {
    /** Whole percent, or null when nothing was planned. */
    habitRates: { habit: Habit; rate: number | null }[]
    tasksDone: number
    goalsCompleted: Goal[]
    averageMood: number | null
    averageEnergy: number | null
  }
}

export interface ReflectionListItem {
  month: string
  preview: string
}

export const reflectionsApi = {
  list: () => apiRequest<ReflectionListItem[]>('/reflections'),
  get: (month: string) => apiRequest<Reflection>(`/reflections/${month}`),
  /** Three blank texts remove the reflection. */
  save: (month: string, text: ReflectionText) =>
    apiRequest<void>(`/reflections/${month}`, { method: 'PUT', body: JSON.stringify(text) }),
}
