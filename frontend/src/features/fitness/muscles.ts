import { differenceInCalendarDays, parseISO } from 'date-fns'
import { MUSCLES } from './api'
import type { Exercise, ExerciseMuscles, Kind, Muscle, Plan, TrainingSlot, Workout } from './api'
import { HISTORY_DAYS } from './suggest'

/** What is known about the muscles besides the workout itself. */
export interface Knowledge {
  chosen: ExerciseMuscles[]
  slots: TrainingSlot[]
  /** The latest first. */
  workouts: Workout[]
}

type Work = Pick<Workout, 'kind' | 'title' | 'exercises'>

/** A run is always for the legs. */
const RUNNING: Muscle[] = ['FRONT_THIGH', 'BACK_THIGH', 'CALVES']
/** What a muscle of a class counts for, as sets of an exercise. */
const CLASS_SETS = 4
/** In a training for the whole body there is time for less of each. */
const FULL_BODY_SETS = 2

const NAMES: Record<Muscle, RegExp> = {
  SHOULDERS: /рамен|рамо|брадичк|shoulder|lateral raise|overhead press|face pull|upright|\bdelt/,
  CHEST: /гърди|лицев|флайс|лежанка|chest|push.?up|bench press|(?<!delt )\bfly/,
  TRAPS: /трапец|брадичк|повдигане на рамене|\btraps?\b|shrug|upright/,
  MID_BACK: /гребане|среда на гърба|(?<!upright )\brow|face pull|middle back/,
  LATS: /скрипец|гребане|набиран|пулоувър|гръб|\blats?\b|(?<!upright )\brow|pull.?up|pull.?down|chin.?up|pullover/,
  LOWER_BACK:
    /кръст|хиперекстенз|(?<!румънска )мъртва тяга|hyperext|lower back|(?<!romanian )deadlift|good morning/,
  TRICEPS: /трицепс|кофички|tricep|\bdips?\b/,
  BICEPS: /бицепс|bicep|hammer curl|barbell curl/,
  CORE: /корем|повдигане на крака|планк|\babs?\b|core|crunch|plank|leg raise|sit.?up/,
  GLUTES:
    /дупе|глутеус|хип тр[ъу]ст|сумо|ритни|абдуктор|напад|степ|клек|румънск|мъртва тяга|хиперекстенз|лег преса|glute|hip thrust|sumo|kick ?back|abduct|lunge|step.?up|squat|leg press|romanian|deadlift|hyperext/,
  FRONT_THIGH:
    /предно бедро|вътрешна част|аддуктор|клек|напад|степ|лег преса|quad|adduct|squat|lunge|step.?up|leg press|leg extension/,
  BACK_THIGH: /задно бедро|румънск|мъртва тяга|hamstring|leg curl|romanian|deadlift|good morning/,
  CALVES: /прас(ец|ци)|calf|calves/,
}

/** By the usual words in the name of an exercise, in Bulgarian and English. */
export function guessMuscles(exercise: string): Muscle[] {
  const name = exercise.toLowerCase()
  // Pulling and pushing for the arms only is done with the same machines as for the back.
  const arms = MUSCLES.filter((m) => (m === 'BICEPS' || m === 'TRICEPS') && NAMES[m].test(name))
  if (arms.length > 0) return arms
  return MUSCLES.filter((muscle) => NAMES[muscle].test(name))
}

export const toggleMuscle = (value: Muscle[], muscle: Muscle) =>
  MUSCLES.filter((m) => (m === muscle ? !value.includes(m) : value.includes(m)))

/** The ones that are usually trained together in the gym: pushing, pulling, legs and the middle. */
export const GROUPS = {
  push: ['CHEST', 'SHOULDERS', 'TRICEPS'],
  pull: ['TRAPS', 'MID_BACK', 'LATS', 'BICEPS'],
  legs: ['GLUTES', 'FRONT_THIGH', 'BACK_THIGH', 'CALVES'],
  core: ['CORE', 'LOWER_BACK'],
} as const satisfies Record<string, readonly Muscle[]>
export type Group = keyof typeof GROUPS
export const GROUP_NAMES = ['push', 'pull', 'legs', 'core'] as const satisfies Group[]

/** Adds the whole group, or takes it away when all of it is there. */
export function toggleGroup(value: Muscle[], group: readonly Muscle[]) {
  const all = group.every((m) => value.includes(m))
  return MUSCLES.filter((m) => (group.includes(m) ? !all : value.includes(m)))
}

export const isFullBody = (muscles: Muscle[]) => muscles.length === MUSCLES.length

const countIn = (group: Group, muscles: Muscle[]) =>
  GROUPS[group].filter((m) => muscles.includes(m)).length

/** Under which muscle an exercise is listed; the first of the chosen ones, if its own is not among them. */
export const mainMuscle = (exercise: Exercise, muscles: Muscle[]): Muscle =>
  muscles.length === 0 || muscles.includes(exercise.mainMuscle) ? exercise.mainMuscle : muscles[0]

const ONLY_FRONT: Muscle[] = ['CHEST', 'BICEPS', 'CORE', 'FRONT_THIGH']
const ONLY_BACK: Muscle[] = [
  'TRAPS',
  'MID_BACK',
  'LATS',
  'LOWER_BACK',
  'TRICEPS',
  'GLUTES',
  'BACK_THIGH',
]

/** From where a picture shows all of them, and how much of the body. */
export function sidesOf(muscles: Muscle[]) {
  const back = muscles.some((m) => ONLY_BACK.includes(m))
  const front = muscles.some((m) => ONLY_FRONT.includes(m)) || !back
  const legs = countIn('legs', muscles)
  const part = legs === 0 ? 'upper' : legs === muscles.length ? 'lower' : 'full'
  const sides = [...(front ? (['front'] as const) : []), ...(back ? (['back'] as const) : [])]
  return sides.map((side) => ({ side, part }) as const)
}

export const musclesOfExercise = (name: string, chosen: ExerciseMuscles[]): Muscle[] =>
  chosen.find((e) => e.name.toLowerCase() === name.trim().toLowerCase())?.muscles ??
  guessMuscles(name)

/** Who leads it: a name from the usual week that is in the title, or else the title itself. */
export function leaderOf({ kind, title }: { kind: Kind; title: string }, slots: TrainingSlot[]) {
  const known = slots.flatMap(({ item }) => (item.kind === kind && item.title) || [])
  return known.find((name) => title.toLowerCase().includes(name.toLowerCase())) ?? title.trim()
}

/**
 * What it trains when nothing was chosen for it (BR-FIT-8): in the gym by the exercises, elsewhere
 * as the last time with the same person. A class is for the whole body until something else is chosen.
 */
export function musclesByDefault(work: Work, { chosen, slots, workouts }: Knowledge) {
  if (work.kind === 'GYM') {
    const all = work.exercises.flatMap((e) => musclesOfExercise(e.name, chosen))
    return MUSCLES.filter((muscle) => all.includes(muscle))
  }
  const name = (w: { kind: Kind; title: string }) => leaderOf(w, slots).toLowerCase()
  const like = workouts.find(
    (w) =>
      w.kind === work.kind && w.muscles?.length && (work.kind === 'RUN' || name(w) === name(work)),
  )
  if (like) return like.muscles ?? undefined
  return { CLASS: [...MUSCLES], RUN: RUNNING, STRETCH: undefined }[work.kind]
}

function setsOf(exercises: { name: string; sets: number }[], chosen: ExerciseMuscles[]) {
  const sets = new Map<Muscle, number>()
  for (const e of exercises)
    for (const muscle of musclesOfExercise(e.name, chosen))
      sets.set(muscle, (sets.get(muscle) ?? 0) + e.sets)
  return sets
}

/** How many sets each muscle got; what is not counted in sets has a fixed number of them. */
export function loadOf(workout: Workout, knowledge: Knowledge): Map<Muscle, number> {
  const sets = setsOf(workout.exercises, knowledge.chosen)
  const muscles = workout.muscles ?? musclesByDefault(workout, knowledge) ?? []
  const each = isFullBody(muscles) ? FULL_BODY_SETS : CLASS_SETS
  return new Map(muscles.map((muscle) => [muscle, sets.get(muscle) ?? each]))
}

/** From 0 for nothing to 3 for a lot. */
export type Level = 0 | 1 | 2 | 3

export interface MuscleState {
  muscle: Muscle
  level: Level
  /** The workout that trained it last. */
  last: Workout | undefined
  /** Days since then; more than the history when there is none. */
  days: number
}

/** The level is by sets in a week since `from`; from 10 on it is a lot. */
export function muscleStates(knowledge: Knowledge, from: string, today: string): MuscleState[] {
  const loads = knowledge.workouts.map((workout) => ({ workout, load: loadOf(workout, knowledge) }))
  const weeks = Math.max(1, (differenceInCalendarDays(parseISO(today), parseISO(from)) + 1) / 7)
  return MUSCLES.map((muscle) => {
    const sets = loads
      .filter(({ workout }) => workout.date >= from)
      .reduce((sum, { load }) => sum + (load.get(muscle) ?? 0), 0)
    const weekly = sets / weeks
    const last = loads.find(({ load }) => load.has(muscle))?.workout
    return {
      muscle,
      level: sets === 0 ? 0 : weekly < 5 ? 1 : weekly < 10 ? 2 : 3,
      last,
      days: last
        ? differenceInCalendarDays(parseISO(today), parseISO(last.date))
        : HISTORY_DAYS + 1,
    }
  })
}

/**
 * The training day whose muscles have waited the longest, by sets (BR-FIT-9). The days come in the
 * order of the program, so without a difference it is the next one.
 */
export function longestWaiting(days: Plan[], states: MuscleState[], chosen: ExerciseMuscles[]) {
  const scored = days.map((plan) => {
    const sets = setsOf(plan.exercises, chosen)
    const all = [...sets.values()].reduce((sum, n) => sum + n, 0)
    const waited = states.reduce((sum, s) => sum + s.days * (sets.get(s.muscle) ?? 0), 0)
    return {
      plan,
      wait: all === 0 ? 0 : waited / all,
      muscles: states.filter((s) => sets.has(s.muscle)).toSorted((a, b) => b.days - a.days),
    }
  })
  return scored.reduce<(typeof scored)[number] | undefined>(
    (best, day) => (best && best.wait >= day.wait ? best : day),
    undefined,
  )
}
