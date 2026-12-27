import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { QueryKey } from '@tanstack/react-query'
import { DASHBOARD_KEY } from '@/features/dashboard/hooks'
import { HABITS_KEY } from '@/features/habits/hooks'
import { dayRange } from '@/lib/dayRange'
import { fitnessApi } from './api'
import type { PlanInput, StretchInput, WorkoutInput } from './api'

const PLANS_KEY = ['workout-plans'] as const
const WORKOUTS_KEY = ['workouts'] as const
const STRETCHES_KEY = ['stretches'] as const

export const usePlans = () => useQuery({ queryKey: PLANS_KEY, queryFn: fitnessApi.plans })

export const useWorkouts = (from: string, to: string) =>
  useQuery({
    queryKey: [...WORKOUTS_KEY, from, to],
    queryFn: () => fitnessApi.workouts(from, to),
  })

/** For moving from day to day without a blank screen between them. */
export const useWorkoutsAround = (from: string, to: string) =>
  useQuery(dayRange(WORKOUTS_KEY, from, to, fitnessApi.workouts))

export const useProgress = () =>
  useQuery({ queryKey: [...WORKOUTS_KEY, 'progress'], queryFn: fitnessApi.progress })

export const useStretches = () =>
  useQuery({ queryKey: STRETCHES_KEY, queryFn: fitnessApi.stretches })

function useSaveAndRemove<Input, Saved>(
  save: (id: string | undefined, input: Input) => Promise<Saved>,
  remove: (id: string) => Promise<void>,
  keys: QueryKey[],
) {
  const queryClient = useQueryClient()
  const onSuccess = () =>
    Promise.all(keys.map((queryKey) => queryClient.invalidateQueries({ queryKey })))
  return {
    save: useMutation({
      mutationFn: ({ id, input }: { id?: string; input: Input }) => save(id, input),
      onSuccess,
    }),
    remove: useMutation({ mutationFn: remove, onSuccess }),
  }
}

export const usePlanMutations = () =>
  useSaveAndRemove<PlanInput, unknown>(fitnessApi.savePlan, fitnessApi.removePlan, [
    PLANS_KEY,
    WORKOUTS_KEY,
  ])

/** A workout also ticks the habit for its day. */
export const useWorkoutMutations = () =>
  useSaveAndRemove<WorkoutInput, unknown>(fitnessApi.saveWorkout, fitnessApi.removeWorkout, [
    WORKOUTS_KEY,
    DASHBOARD_KEY,
    HABITS_KEY,
  ])

export const useStretchMutations = () =>
  useSaveAndRemove<StretchInput, unknown>(fitnessApi.saveStretch, fitnessApi.removeStretch, [
    STRETCHES_KEY,
  ])
