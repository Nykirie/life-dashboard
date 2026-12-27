import { apiRequest } from '@/lib/apiClient'
import type { Weekday } from './weekdays'

export interface PlanExercise {
  name: string
  sets: number
  reps: number
}

export interface WorkoutExercise extends PlanExercise {
  /** null without added weight. */
  weightKg: number | null
}

export interface PlanInput {
  name: string
  exercises: PlanExercise[]
  /** Empty when it has no fixed place in the week. */
  weekdays: Weekday[]
}

export interface Plan extends PlanInput {
  id: string
}

export interface WorkoutInput {
  date: string
  title: string
  planId: string | null
  durationMinutes: number | null
  notes: string | null
  exercises: WorkoutExercise[]
}

export interface Workout extends WorkoutInput {
  id: string
}

export interface ExerciseProgress {
  name: string
  /** The oldest first. */
  points: {
    date: string
    sets: number
    reps: number
    maxWeightKg: number | null
    /** Sets x reps x weight. */
    volume: number
  }[]
}

export const AREAS = [
  'NECK',
  'SHOULDERS',
  'ARMS',
  'CHEST',
  'UPPER_BACK',
  'LOWER_BACK',
  'CORE',
  'HIPS',
  'LEGS',
  'FEET',
] as const
export type Area = (typeof AREAS)[number]

export interface StretchInput {
  name: string
  description: string | null
  benefits: string | null
  areas: Area[]
}

export interface Stretch extends StretchInput {
  id: string
}

const send = <T>(path: string, method: string, value: unknown) =>
  apiRequest<T>(path, { method, body: JSON.stringify(value) })

/** Creates the record when there is no id. */
const saver =
  <Input, Saved>(path: string) =>
  (id: string | undefined, input: Input) =>
    id ? send<Saved>(`${path}/${id}`, 'PUT', input) : send<Saved>(path, 'POST', input)

const remover = (path: string) => (id: string) =>
  apiRequest<void>(`${path}/${id}`, { method: 'DELETE' })

export const fitnessApi = {
  plans: () => apiRequest<Plan[]>('/workout-plans'),
  savePlan: saver<PlanInput, Plan>('/workout-plans'),
  removePlan: remover('/workout-plans'),
  workouts: (from: string, to: string) =>
    apiRequest<Workout[]>(`/workouts?${new URLSearchParams({ from, to })}`),
  saveWorkout: saver<WorkoutInput, Workout>('/workouts'),
  removeWorkout: remover('/workouts'),
  progress: () => apiRequest<ExerciseProgress[]>('/workouts/progress'),
  stretches: () => apiRequest<Stretch[]>('/stretches'),
  saveStretch: saver<StretchInput, Stretch>('/stretches'),
  removeStretch: remover('/stretches'),
}
