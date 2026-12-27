import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { QueryKey } from '@tanstack/react-query'
import { DASHBOARD_KEY } from '@/features/dashboard/hooks'
import { HABITS_KEY } from '@/features/habits/hooks'
import { dayRange } from '@/lib/dayRange'
import { shiftDate } from '@/features/tasks/dates'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { fitnessApi } from './api'
import type {
  Exercise,
  ExerciseInput,
  ExerciseMuscles,
  Plan,
  PlanInput,
  Program,
  ProgramInput,
  SlotInput,
  StretchInput,
  TrainingDay,
  WorkoutInput,
} from './api'
import type { Knowledge } from './muscles'
import { keptName, shownName } from './names'
import type { Schedule } from './schedule'
import { HISTORY_DAYS } from './suggest'

const PLANS_KEY = ['workout-plans'] as const
const PROGRAMS_KEY = ['training-programs'] as const
const SLOTS_KEY = ['training-slots'] as const
const DAYS_KEY = ['training-days'] as const
const WORKOUTS_KEY = ['workouts'] as const
const MUSCLES_KEY = ['exercise-muscles'] as const
const EXERCISES_KEY = ['exercises'] as const
const NAMES_KEY = ['training-names'] as const
const STRETCHES_KEY = ['stretches'] as const

const useSlots = () => useQuery({ queryKey: SLOTS_KEY, queryFn: fitnessApi.slots })

/** The training days of every program, also of those that are off. */
export const useAllPlans = () => useQuery({ queryKey: PLANS_KEY, queryFn: fitnessApi.plans })

export const usePrograms = () => useQuery({ queryKey: PROGRAMS_KEY, queryFn: fitnessApi.programs })

/** The training days to choose from: those of the programs that are on. */
export function usePlans() {
  const plans = useAllPlans()
  const programs = usePrograms()
  const data = useMemo(() => {
    const on = new Set(programs.data?.filter((p) => p.enabled).map((p) => p.id))
    return programs.data && plans.data?.filter((plan) => on.has(plan.programId))
  }, [plans.data, programs.data])
  return { data, error: plans.error ?? programs.error }
}

/** Everything that says where I am going on the days of the range. */
export function useSchedule(from: string, to: string) {
  const plans = usePlans()
  const slots = useSlots()
  const days = useQuery(dayRange(DAYS_KEY, from, to, fitnessApi.days))
  const data: Schedule | undefined = plans.data &&
    slots.data &&
    days.data && { plans: plans.data, slots: slots.data, days: days.data }
  return { data, error: plans.error ?? slots.error ?? days.error }
}

/** The choice shows at once, and goes back if it could not be saved. */
export function useSaveTrainingDay() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: fitnessApi.saveDay,
    onMutate: async (day: TrainingDay) => {
      await queryClient.cancelQueries({ queryKey: DAYS_KEY })
      queryClient.setQueriesData<TrainingDay[]>(
        { queryKey: DAYS_KEY },
        (days) => days && [...days.filter((d) => d.date !== day.date), day],
      )
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: DAYS_KEY }),
  })
}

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

/** The user's own list to choose from (BR-FIT-11). */
export const useExercises = () =>
  useQuery({ queryKey: EXERCISES_KEY, queryFn: fitnessApi.exercises })

export const useExerciseMuscles = () =>
  useQuery({ queryKey: MUSCLES_KEY, queryFn: fitnessApi.exerciseMuscles })

/** Everything that says which muscles a workout trained; it fills in as the answers come. */
export function useKnowledge(today: string): Knowledge {
  const chosen = useExerciseMuscles()
  const slots = useSlots()
  const workouts = useWorkouts(shiftDate('day', today, -HISTORY_DAYS), today)
  return { chosen: chosen.data ?? [], slots: slots.data ?? [], workouts: workouts.data ?? [] }
}

/** The choice shows at once, and goes back if it could not be saved. */
export function useSaveExerciseMuscles() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: fitnessApi.saveExerciseMuscles,
    onMutate: async (saved: ExerciseMuscles) => {
      await queryClient.cancelQueries({ queryKey: MUSCLES_KEY })
      const same = (e: ExerciseMuscles) => e.name.toLowerCase() === saved.name.toLowerCase()
      queryClient.setQueryData<ExerciseMuscles[]>(MUSCLES_KEY, (all = []) => [
        ...all.filter((e) => !same(e)),
        saved,
      ])
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: MUSCLES_KEY }),
  })
}

/** The second names of exercises and training days (BR-FIT-10). */
export function useNames() {
  const { i18n } = useTranslation()
  const { data: names = [] } = useQuery({ queryKey: NAMES_KEY, queryFn: fitnessApi.names })
  return {
    names,
    /** In the language of the page. */
    show: (name: string) => shownName(name, names, i18n.language),
    /** As it is saved, so that the progress stays with the same exercise. */
    keep: (typed: string) => keptName(typed, names),
  }
}

export function useSaveName() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: fitnessApi.saveName,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: NAMES_KEY }),
  })
}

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
  useSaveAndRemove<PlanInput, Plan>(fitnessApi.savePlan, fitnessApi.removePlan, [
    PLANS_KEY,
    WORKOUTS_KEY,
  ])

export const useProgramMutations = () =>
  useSaveAndRemove<ProgramInput, Program>(fitnessApi.saveProgram, fitnessApi.removeProgram, [
    PROGRAMS_KEY,
    PLANS_KEY,
    WORKOUTS_KEY,
  ])

export const useExerciseMutations = () =>
  useSaveAndRemove<ExerciseInput, Exercise>(fitnessApi.saveExercise, fitnessApi.removeExercise, [
    EXERCISES_KEY,
    MUSCLES_KEY,
    NAMES_KEY,
  ])

export const useSlotMutations = () =>
  useSaveAndRemove<SlotInput, unknown>(fitnessApi.saveSlot, fitnessApi.removeSlot, [SLOTS_KEY])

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
