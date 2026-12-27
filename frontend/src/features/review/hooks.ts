import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { reviewApi } from './api'
import type { ReviewText, WeeklyReview } from './api'

const reviewKey = (weekStart: string) => ['weekly-reviews', weekStart]

/** Always read again on opening: the summary depends on every other module. */
export const reviewOf = (weekStart: string) => ({
  queryKey: reviewKey(weekStart),
  queryFn: () => reviewApi.get(weekStart),
  staleTime: 0,
})
export const useReview = (weekStart: string, enabled = true) =>
  useQuery({ ...reviewOf(weekStart), enabled })

export function useSaveReview(weekStart: string) {
  const queryClient = useQueryClient()
  return useMutation({
    // Saves run one after another, so an older text never overwrites a newer one.
    scope: { id: `review-${weekStart}` },
    mutationFn: (text: ReviewText) => reviewApi.save(weekStart, text),
    onSuccess: (_, text) =>
      queryClient.setQueryData<WeeklyReview>(
        reviewKey(weekStart),
        (data) => data && { ...data, text },
      ),
  })
}
