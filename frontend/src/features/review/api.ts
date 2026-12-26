import type { Habit } from '@/features/habits/types'
import { apiRequest } from '@/lib/apiClient'

export const REVIEW_FIELDS = ['wentWell', 'toImprove', 'focus'] as const
export type ReviewText = Record<(typeof REVIEW_FIELDS)[number], string>

export interface WeeklyReview {
  weekStart: string
  text: ReviewText
  /** What the week before set out to do; empty when nothing was written. */
  previousFocus: string
  /** Averages are null when no day has a value. */
  summary: {
    habitRates: { habit: Habit; rate: number | null }[]
    tasksDone: number
    averageMood: number | null
    averageEnergy: number | null
    workouts: number
    stretchMinutes: number
    averageWaterLiters: number | null
    averageSleepHours: number | null
    /** null while no money was ever written down. */
    spent: number | null
    noSpendDays: number
  }
}

export const reviewApi = {
  get: (weekStart: string) => apiRequest<WeeklyReview>(`/weekly-reviews/${weekStart}`),
  /** Three blank texts remove the review. */
  save: (weekStart: string, text: ReviewText) =>
    apiRequest<void>(`/weekly-reviews/${weekStart}`, { method: 'PUT', body: JSON.stringify(text) }),
}
