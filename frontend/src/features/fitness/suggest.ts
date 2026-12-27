import type { ExerciseProgress, Plan, Workout, WorkoutExercise, WorkoutInput } from './api'

/** How far back the workouts are loaded. */
export const HISTORY_DAYS = 90

/**
 * The training day after the last one done, starting over after the last day of the program. The
 * program is the one that was used last (BR-FIT-6).
 */
export const nextPlan = (plans: Plan[], latestFirst: Workout[]): Plan | undefined =>
  programFromNext(plans, latestFirst)[0]

/** The training days of the program that was used last, starting with the next one. */
export function programFromNext(plans: Plan[], latestFirst: Workout[]): Plan[] {
  const last = latestFirst.find((w) => plans.some((p) => p.id === w.planId))
  const { programId } = plans.find((p) => p.id === last?.planId) ?? plans[0] ?? {}
  const days = plans.filter((p) => p.programId === programId)
  const next = days.findIndex((p) => p.id === last?.planId) + 1
  return [...days.slice(next), ...days.slice(0, next)]
}

/** The exercises of a plan with the weight used the last time. */
export function withLastWeights(
  plan: Pick<Plan, 'exercises'>,
  progress: ExerciseProgress[],
): WorkoutExercise[] {
  const weights = new Map(
    progress.map((p) => [
      p.name.toLowerCase(),
      p.points.findLast((point) => point.maxWeightKg !== null)?.maxWeightKg ?? null,
    ]),
  )
  return plan.exercises.map((e) => ({ ...e, weightKg: weights.get(e.name.toLowerCase()) ?? null }))
}

/** A workout to fill in, from a training day of the program or empty. */
export const newWorkout = (
  date: string,
  plan: Plan | undefined,
  progress: ExerciseProgress[],
): WorkoutInput => ({
  kind: 'GYM',
  date,
  title: plan?.name ?? '',
  planId: plan?.id ?? null,
  durationMinutes: null,
  distanceKm: null,
  notes: null,
  muscles: null,
  exercises: plan ? withLastWeights(plan, progress) : [],
})

/** Names of exercises to choose from while typing. */
export const knownExercises = (
  plans: Plan[],
  progress: ExerciseProgress[],
  list: { name: string }[] = [],
): string[] =>
  [
    ...new Map(
      // The name in the programs wins over the same one in other letters.
      [...list, ...progress, ...plans.flatMap((p) => p.exercises)].map((e) => [
        e.name.toLowerCase(),
        e.name,
      ]),
    ).values(),
  ].toSorted()

/** Exercises done with more weight than at the start of the time; the latest first (BR-FIT-3). */
export const heavier = (progress: ExerciseProgress[], from: string) =>
  progress
    .flatMap(({ name, points }) => {
      const weighted = points.filter((p) => p.date >= from && p.maxWeightKg !== null)
      const [first, last] = [weighted[0], weighted.at(-1)]
      const before = first?.maxWeightKg ?? 0
      const now = last?.maxWeightKg ?? 0
      return last && now > before ? [{ name, before, now, date: last.date }] : []
    })
    .toSorted((a, b) => b.date.localeCompare(a.date) || b.now - b.before - (a.now - a.before))
