import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { DASHBOARD_KEY } from '@/features/dashboard/hooks'
import type { Dashboard } from '@/features/dashboard/types'
import { REFLECTIONS_KEY } from '@/features/reflections/keys'
import { moodApi } from './api'
import type { MoodDay } from './api'

const MOOD_KEY = ['moods'] as const
const SAVE_KEY = ['moods', 'save'] as const

const yearKey = (year: number) => [...MOOD_KEY, year]

export const moodYear = (year: number) => ({
  queryKey: yearKey(year),
  queryFn: () => moodApi.year(year),
})
export const useMoodYear = (year: number) => useQuery(moodYear(year))

/** A tap shows at once. Quick taps are saved one after another, and the last one decides. */
export function useSaveMood() {
  const queryClient = useQueryClient()
  const show = (day: MoodDay) => {
    queryClient.setQueryData<Dashboard>(
      [...DASHBOARD_KEY, day.date],
      (data) => data && { ...data, mood: day },
    )
    queryClient.setQueryData<MoodDay[]>(
      yearKey(Number(day.date.slice(0, 4))),
      (days) => days && [...days.filter((d) => d.date !== day.date), day],
    )
  }
  return useMutation({
    mutationKey: SAVE_KEY,
    scope: { id: 'mood' },
    mutationFn: ({ date, mood, energy }: MoodDay) => moodApi.save(date, { mood, energy }),
    onMutate: async (day) => {
      show(day)
      await Promise.all([
        queryClient.cancelQueries({ queryKey: DASHBOARD_KEY }),
        queryClient.cancelQueries({ queryKey: MOOD_KEY }),
      ])
      show(day)
    },
    // Also after a failure, so the screen goes back to what is really saved.
    onSettled: () => {
      if (queryClient.isMutating({ mutationKey: SAVE_KEY }) > 1) return
      return Promise.all(
        [DASHBOARD_KEY, MOOD_KEY, REFLECTIONS_KEY].map((queryKey) =>
          queryClient.invalidateQueries({ queryKey }),
        ),
      )
    },
  })
}
