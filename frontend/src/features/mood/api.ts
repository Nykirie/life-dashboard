import { apiRequest } from '@/lib/apiClient'

export type Rating = 1 | 2 | 3 | 4 | 5
export const RATINGS: Rating[] = [1, 2, 3, 4, 5]

/** The two things rated every day. */
export const SCALES = ['mood', 'energy'] as const
export type Scale = (typeof SCALES)[number]

export type Ratings = Record<Scale, Rating | null>
export interface MoodDay extends Ratings {
  date: string
}

export const moodApi = {
  year: (year: number) => apiRequest<MoodDay[]>(`/moods?year=${year}`),
  /** No ratings at all remove the entry of that day. */
  save: (date: string, ratings: Ratings) =>
    apiRequest<MoodDay | undefined>(`/moods/${date}`, {
      method: 'PUT',
      body: JSON.stringify(ratings),
    }),
}
