import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { DASHBOARD_KEY } from '@/features/dashboard/hooks'
import { thoughtsApi } from './api'

const THOUGHTS_KEY = ['thoughts'] as const

export const useThoughts = (q: string, page: number) =>
  useQuery({
    queryKey: [...THOUGHTS_KEY, q, page],
    queryFn: () => thoughtsApi.search(q, page),
    placeholderData: keepPreviousData,
  })

export function useThoughtMutations() {
  const queryClient = useQueryClient()
  const onSuccess = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: THOUGHTS_KEY }),
      queryClient.invalidateQueries({ queryKey: DASHBOARD_KEY }),
    ])
  return {
    save: useMutation({
      mutationFn: ({ date, text }: { date: string; text: string }) => thoughtsApi.save(date, text),
      onSuccess,
    }),
    remove: useMutation({ mutationFn: (date: string) => thoughtsApi.remove(date), onSuccess }),
  }
}
