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

/** Decides what is written down: exercises, minutes only, or a distance. */
export const KINDS = ['GYM', 'CLASS', 'STRETCH', 'RUN'] as const
export type Kind = (typeof KINDS)[number]

/** The parts of the body map; the inner thigh counts as the front one. */
export const MUSCLES = [
  'CHEST',
  'SHOULDERS',
  'TRICEPS',
  'TRAPS',
  'MID_BACK',
  'LATS',
  'BICEPS',
  'GLUTES',
  'FRONT_THIGH',
  'BACK_THIGH',
  'CALVES',
  'CORE',
  'LOWER_BACK',
] as const
export type Muscle = (typeof MUSCLES)[number]

/** What an exercise or a training day is called in the other language. */
export interface TrainingName {
  /** As it is written in the programs and workouts. */
  name: string
  translation: string
}

export const EQUIPMENT = ['BARBELL', 'DUMBBELL', 'MACHINE', 'CABLE', 'BODYWEIGHT', 'OTHER'] as const
export type Equipment = (typeof EQUIPMENT)[number]

interface ExerciseData extends PlanExercise {
  equipment: Equipment
  /** What `reps` counts. */
  unit: 'REPS' | 'SECONDS'
  howTo: string | null
  howToEn: string | null
}

/** An exercise from the user's own list to choose from. */
export interface Exercise extends ExerciseData {
  id: string
  mainMuscle: Muscle
}

export interface ExerciseInput extends ExerciseData {
  /** The name in the other language. */
  translation: string | null
  /** The main one first. */
  muscles: Muscle[]
}

/** What the user chose for an exercise instead of the guess from its name. */
export interface ExerciseMuscles {
  name: string
  muscles: Muscle[]
}

export interface ProgramInput {
  name: string
  notes: string | null
  /** Only the training days of an enabled one are offered. */
  enabled: boolean
}

/** A saved program for the gym; its training days are the plans. */
export interface Program extends ProgramInput {
  id: string
}

/** Something to go to on a day. */
export interface TrainingItem {
  kind: Kind
  /** Who leads it or what it is. */
  title: string | null
  /** As `HH:mm`; null when it can be at any time. */
  startTime: string | null
}

export interface SlotInput {
  item: TrainingItem
  /** false for what happens only sometimes. */
  regular: boolean
  weekdays: Weekday[]
}

/** A place in the usual week. */
export interface TrainingSlot extends SlotInput {
  id: string
}

/** What was chosen for one day instead of the usual week; without items it is for rest. */
export interface TrainingDay {
  date: string
  items: TrainingItem[]
}

export interface PlanInput {
  programId: string
  name: string
  exercises: PlanExercise[]
  /** Empty when it has no fixed place in the week. */
  weekdays: Weekday[]
}

export interface Plan extends PlanInput {
  id: string
}

export interface WorkoutInput {
  kind: Kind
  date: string
  title: string
  planId: string | null
  durationMinutes: number | null
  /** Only for a run. */
  distanceKm: number | null
  notes: string | null
  /** null when they were not chosen, and follow from the exercises or the last class like it. */
  muscles: Muscle[] | null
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
  programs: () => apiRequest<Program[]>('/training-programs'),
  saveProgram: saver<ProgramInput, Program>('/training-programs'),
  removeProgram: remover('/training-programs'),
  slots: () => apiRequest<TrainingSlot[]>('/training-slots'),
  saveSlot: saver<SlotInput, TrainingSlot>('/training-slots'),
  removeSlot: remover('/training-slots'),
  days: (from: string, to: string) =>
    apiRequest<TrainingDay[]>(`/training-days?${new URLSearchParams({ from, to })}`),
  saveDay: ({ date, items }: TrainingDay) =>
    send<TrainingDay>(`/training-days/${date}`, 'PUT', { items }),
  workouts: (from: string, to: string) =>
    apiRequest<Workout[]>(`/workouts?${new URLSearchParams({ from, to })}`),
  saveWorkout: saver<WorkoutInput, Workout>('/workouts'),
  removeWorkout: remover('/workouts'),
  progress: () => apiRequest<ExerciseProgress[]>('/workouts/progress'),
  exercises: () => apiRequest<Exercise[]>('/exercises'),
  saveExercise: saver<ExerciseInput, Exercise>('/exercises'),
  removeExercise: remover('/exercises'),
  exerciseMuscles: () => apiRequest<ExerciseMuscles[]>('/exercise-muscles'),
  saveExerciseMuscles: (input: ExerciseMuscles) =>
    send<ExerciseMuscles>('/exercise-muscles', 'PUT', input),
  names: () => apiRequest<TrainingName[]>('/training-names'),
  /** An empty translation takes it away. */
  saveName: (input: TrainingName) => send<void>('/training-names', 'PUT', input),
  stretches: () => apiRequest<Stretch[]>('/stretches'),
  saveStretch: saver<StretchInput, Stretch>('/stretches'),
  removeStretch: remover('/stretches'),
}
