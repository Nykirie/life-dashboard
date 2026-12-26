import { numberText, parseNumber } from '@/lib/numbers'
import type { WorkoutExercise } from './api'

/** One exercise while it is being typed. */
export interface ExerciseDraft {
  key: number
  name: string
  sets: string
  reps: string
  weight: string
}

let nextKey = 0

export const toDraft = (exercise?: Partial<WorkoutExercise>): ExerciseDraft => ({
  key: nextKey++,
  name: exercise?.name ?? '',
  sets: String(exercise?.sets ?? 3),
  reps: String(exercise?.reps ?? 12),
  weight: numberText(exercise?.weightKg ?? null),
})

/** Rows without a name are left out. */
export const fromDrafts = (drafts: ExerciseDraft[]): WorkoutExercise[] =>
  drafts
    .filter((d) => d.name.trim())
    .map((d) => ({
      name: d.name.trim(),
      sets: Number(d.sets),
      reps: Number(d.reps),
      weightKg: parseNumber(d.weight),
    }))
