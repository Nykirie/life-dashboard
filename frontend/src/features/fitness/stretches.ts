import { MUSCLES } from './api'
import type { Muscle, Stretch } from './api'
import { GROUPS, GROUP_NAMES } from './muscles'

/** The parts of the body that are only stretched, never trained. */
export const STRETCH_ONLY = ['NECK', 'FEET'] as const
export type Zone = Muscle | (typeof STRETCH_ONLY)[number]

export const isMuscle = (zone: Zone): zone is Muscle => MUSCLES.some((m) => m === zone)

const LEGS: Muscle[] = ['GLUTES', 'FRONT_THIGH', 'BACK_THIGH', 'CALVES']
/** The muscles of the parts that hold more than one, by the usual words, in English and Bulgarian. */
const WORDS: Partial<Record<Muscle, RegExp>> = {
  BICEPS: /bicep|бицепс/,
  TRICEPS: /tricep|трицепс/,
  GLUTES: /glute|\bhips?\b(?! flexor)|дупе|глутеус|\bтаз/,
  FRONT_THIGH: /quad|groin|inner thigh|adductor|hip flexor|предно бедро|вътрешн|слабин/,
  BACK_THIGH: /hamstring|splits?\b|задно бедро/,
  CALVES: /calf|calves|achilles|lower leg|прас(ец|ци)|ахилес/,
}

/** What it helps says it best, then the name, and the description only when they are silent. */
function named({ benefits, name, description }: Stretch, among: Muscle[]): Muscle[] {
  for (const text of [benefits, name, description]) {
    const found = among.filter((m) => WORDS[m]?.test(text?.toLowerCase() ?? ''))
    if (found.length > 0) return found
  }
  return []
}

/** What a stretch is for on the body map (BR-FIT-12). */
export function zonesOf(stretch: Stretch): Zone[] {
  const orAll = (found: Muscle[], all: Muscle[]) => (found.length > 0 ? found : all)
  const zones = stretch.areas.flatMap((area): Zone[] => {
    switch (area) {
      case 'ARMS':
        return orAll(named(stretch, ['BICEPS', 'TRICEPS']), ['BICEPS', 'TRICEPS'])
      case 'UPPER_BACK':
        return ['TRAPS', 'MID_BACK', 'LATS']
      case 'HIPS':
        return ['GLUTES', ...named(stretch, ['FRONT_THIGH', 'BACK_THIGH'])]
      case 'LEGS':
        return orAll(named(stretch, LEGS), ['FRONT_THIGH', 'BACK_THIGH', 'CALVES'])
      case 'FEET':
        return ['FEET', ...named(stretch, ['CALVES'])]
      default:
        return [area]
    }
  })
  return [...new Set(zones)]
}

const SUGGESTED = 5
const WHOLE_BODY = new Map(MUSCLES.map((m): [Muscle, number] => [m, 1]))

interface Suggested {
  stretch: Stretch
  zones: Zone[]
  /** What it was picked for. */
  muscle: Muscle
}

/**
 * A few stretches for what was trained, or for the whole body when nothing was: the heaviest muscle of every
 * group first, so that all are covered. `turn` changes with the day, for a different choice next time.
 */
export function stretchesAfter(trained: Map<Muscle, number>, stretches: Stretch[], turn: number) {
  const load = trained.size > 0 ? trained : WHOLE_BODY
  const heaviest = (a: Muscle, b: Muscle) => (load.get(b) ?? 0) - (load.get(a) ?? 0)
  const groups = GROUP_NAMES.map((g) => GROUPS[g].filter((m) => load.has(m)).toSorted(heaviest))
  const muscles = [0, 1, 2, 3].flatMap((i) =>
    groups.flatMap((group) => group.slice(i, i + 1)).toSorted(heaviest),
  )
  const all = stretches.map((stretch) => ({ stretch, zones: zonesOf(stretch) }))
  const picked: Suggested[] = []
  const pickFor = (muscle: Muscle) => {
    const fitting = all.filter(
      (s) => s.zones.includes(muscle) && !picked.some((p) => p.stretch === s.stretch),
    )
    if (picked.length < SUGGESTED && fitting.length > 0)
      picked.push({ ...fitting[turn % fitting.length], muscle })
  }
  for (const muscle of muscles)
    if (!picked.some(({ zones }) => zones.includes(muscle))) pickFor(muscle)
  // Every muscle has one; the places that are left are for a second one.
  for (let i = 0; i < SUGGESTED; i++) muscles.forEach(pickFor)
  return picked
}
