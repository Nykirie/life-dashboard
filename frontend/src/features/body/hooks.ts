import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { DASHBOARD_KEY } from '@/features/dashboard/hooks'
import type { Dashboard } from '@/features/dashboard/types'
import { HABITS_KEY } from '@/features/habits/hooks'
import { dayRange } from '@/lib/dayRange'
import { bodyApi } from './api'
import type { BodyDay } from './api'

const BODY_KEY = ['body'] as const
const SAVE_KEY = ['body', 'save'] as const

export const useBodyRange = (from: string, to: string) =>
  useQuery({ queryKey: [...BODY_KEY, from, to], queryFn: () => bodyApi.range(from, to) })

/** For moving from day to day without a blank screen between them. */
export const useBodyAround = (from: string, to: string) =>
  useQuery(dayRange(BODY_KEY, from, to, bodyApi.range))

/** A tap shows at once. Quick taps are saved one after another, and the last one decides. */
export function useSaveBody() {
  const queryClient = useQueryClient()
  const show = (day: BodyDay) => {
    queryClient.setQueryData<Dashboard>(
      [...DASHBOARD_KEY, day.date],
      (data) => data && { ...data, body: day },
    )
    for (const query of queryClient.getQueryCache().findAll({ queryKey: BODY_KEY })) {
      const [, from, to] = query.queryKey as string[]
      if (day.date < from || day.date > to) continue
      queryClient.setQueryData<BodyDay[]>(
        query.queryKey,
        (days) => days && [...days.filter((d) => d.date !== day.date), day],
      )
    }
  }
  return useMutation({
    mutationKey: SAVE_KEY,
    scope: { id: 'body' },
    mutationFn: ({ date, waterMl, sleepHours, stretchMinutes }: BodyDay) =>
      bodyApi.save(date, { waterMl, sleepHours, stretchMinutes }),
    onMutate: async (day) => {
      show(day)
      await Promise.all([
        queryClient.cancelQueries({ queryKey: DASHBOARD_KEY }),
        queryClient.cancelQueries({ queryKey: BODY_KEY }),
      ])
      show(day)
    },
    // Also after a failure, so the screen goes back to what is really saved. The habits may have changed too.
    onSettled: () => {
      if (queryClient.isMutating({ mutationKey: SAVE_KEY }) > 1) return
      return Promise.all(
        [DASHBOARD_KEY, BODY_KEY, HABITS_KEY].map((queryKey) =>
          queryClient.invalidateQueries({ queryKey }),
        ),
      )
    },
  })
}
