import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { DASHBOARD_KEY } from '@/features/dashboard/hooks'
import { HABITS_KEY } from '@/features/habits/hooks'
import { challengesApi } from './api'
import type { ChallengeInput } from './api'

const CHALLENGES_KEY = ['challenges'] as const

/** Always read again on opening: a habit ticked elsewhere counts here too. */
export const useChallenges = () =>
  useQuery({ queryKey: CHALLENGES_KEY, queryFn: challengesApi.list, staleTime: 0 })

export function useChallengeMutations() {
  const queryClient = useQueryClient()
  const refresh = () =>
    Promise.all(
      [CHALLENGES_KEY, DASHBOARD_KEY, HABITS_KEY].map((queryKey) =>
        queryClient.invalidateQueries({ queryKey }),
      ),
    )
  return {
    create: useMutation({
      mutationFn: (input: ChallengeInput) => challengesApi.create(input),
      onSuccess: refresh,
    }),
    restart: useMutation({ mutationFn: challengesApi.restart, onSuccess: refresh }),
    abandon: useMutation({ mutationFn: challengesApi.abandon, onSuccess: refresh }),
    remove: useMutation({ mutationFn: challengesApi.remove, onSuccess: refresh }),
  }
}

export interface Check {
  id: string
  ruleId: string
  date: string
  kept: boolean
}

export function useSetKept() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, ruleId, date, kept }: Check) =>
      challengesApi.setKept(id, ruleId, date, kept),
    onSettled: () =>
      Promise.all(
        [CHALLENGES_KEY, DASHBOARD_KEY, HABITS_KEY].map((queryKey) =>
          queryClient.invalidateQueries({ queryKey }),
        ),
      ),
  })
}
