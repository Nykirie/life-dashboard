import { apiRequest } from '@/lib/apiClient'

export interface BodyValues {
  waterMl: number
  /** null until it is entered. */
  sleepHours: number | null
  stretchMinutes: number
}

export interface BodyDay extends BodyValues {
  date: string
}

/** The same goals as on the server, which ticks the habits from here on. */
export const WATER_GOAL_ML = 2000
export const SLEEP_GOAL_HOURS = 8
export const MAX_WATER_ML = 10_000
/** Only for drawing: any stretching ticks the habit. */
export const STRETCH_FULL_MINUTES = 10

export const emptyDay = (date: string): BodyDay => ({
  date,
  waterMl: 0,
  sleepHours: null,
  stretchMinutes: 0,
})

export const bodyApi = {
  range: (from: string, to: string) =>
    apiRequest<BodyDay[]>(`/body?${new URLSearchParams({ from, to })}`),
  save: (date: string, values: BodyValues) =>
    apiRequest<BodyDay>(`/body/${date}`, { method: 'PUT', body: JSON.stringify(values) }),
}
