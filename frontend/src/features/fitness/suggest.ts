import type { ExerciseProgress, Plan, Workout, WorkoutExercise } from './api'

/** The training day after the last one done, starting over after the last day of the program. */
export function nextPlan(plans: Plan[], latestFirst: Workout[]): Plan | undefined {
  const last = latestFirst.find((w) => plans.some((p) => p.id === w.planId))
  const index = plans.findIndex((p) => p.id === last?.planId)
  return plans[(index + 1) % plans.length]
}

/** The exercises of a plan with the weight used the last time. */
export function withLastWeights(plan: Plan, progress: ExerciseProgress[]): WorkoutExercise[] {
  const weights = new Map(
    progress.map((p) => [
      p.name.toLowerCase(),
      p.points.findLast((point) => point.maxWeightKg !== null)?.maxWeightKg ?? null,
    ]),
  )
  return plan.exercises.map((e) => ({ ...e, weightKg: weights.get(e.name.toLowerCase()) ?? null }))
}
