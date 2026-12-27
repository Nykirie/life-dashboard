import { describe, expect, it } from 'vitest'
import { MUSCLES } from './api'
import type { Muscle, Plan, Workout } from './api'
import { guessMuscles, loadOf, longestWaiting, muscleStates } from './muscles'
import type { Knowledge } from './muscles'

const workout = (over: Partial<Workout>): Workout => ({
  id: 'w',
  kind: 'CLASS',
  date: '2026-12-20',
  title: 'Ann',
  planId: null,
  durationMinutes: null,
  distanceKm: null,
  notes: null,
  muscles: null,
  exercises: [],
  ...over,
})
const slot = {
  id: 's',
  item: { kind: 'CLASS', title: 'Ann', startTime: null } as const,
  regular: true,
  weekdays: [],
}
const know = (...workouts: Workout[]): Knowledge => ({ chosen: [], slots: [slot], workouts })

describe('guessMuscles', () => {
  it.each<[string, Muscle[]]>([
    ['Хип Тръст / Сумо клек', ['GLUTES', 'FRONT_THIGH']],
    ['АБДуктор машина (за дупе)', ['GLUTES']],
    ['АДДуктор за вътрешна част на бедрата', ['FRONT_THIGH']],
    ['Сгъване за задно бедро от лег', ['BACK_THIGH']],
    ['Румънска тяга с щанга или дъмбели', ['GLUTES', 'BACK_THIGH']],
    ['Гребане на долен скрипец', ['MID_BACK', 'LATS']],
    ['Горен скрипец с широк хват', ['LATS']],
    ['Dumbbell upright row', ['SHOULDERS', 'TRAPS']],
    ['Rear delt fly', ['SHOULDERS']],
    ['Deadlift', ['GLUTES', 'BACK_THIGH', 'LOWER_BACK']],
    ['Лицеви опори / Машина за гърди / флайс', ['CHEST']],
    ['Повдигане на дъмбели към брадичката', ['SHOULDERS', 'TRAPS']],
    ['Раменни преси с дъмбели или машина', ['SHOULDERS']],
    ['Разгъване за трицепс от горна макара', ['TRICEPS']],
    ['Сгъване за бицепс на машина', ['BICEPS']],
    ['Повдигане на краката от вис или лег', ['CORE']],
    ['Повдигане на пръсти за прасец от стоеж', ['CALVES']],
    ['Хиперекстензии за дупе', ['GLUTES', 'LOWER_BACK']],
    ['Нещо друго', []],
  ])('%s', (name, muscles) => expect(guessMuscles(name)).toEqual(muscles))
})

describe('loadOf', () => {
  const squat = { name: 'Squat', sets: 5, reps: 5, weightKg: null }

  it('counts the sets, unless something else was chosen for the workout', () => {
    const gym = workout({ kind: 'GYM', exercises: [squat] })
    expect([...loadOf(gym, know())]).toEqual([
      ['GLUTES', 5],
      ['FRONT_THIGH', 5],
    ])
    const own = { ...gym, muscles: ['GLUTES', 'CORE'] as Muscle[] }
    expect([...loadOf(own, know())]).toEqual([
      ['GLUTES', 5],
      ['CORE', 4],
    ])
  })

  it('takes a class as the last one with the same person', () => {
    const past = workout({ title: 'Strong - Ann', muscles: ['LATS'] })
    expect([...loadOf(workout({}), know(past)).keys()]).toEqual(['LATS'])
    expect(loadOf(workout({ kind: 'STRETCH', title: 'Ben' }), know(past)).size).toBe(0)
    expect(loadOf(workout({ muscles: [] }), know(past)).size).toBe(0)
  })
})

describe('a class without chosen muscles', () => {
  it('trains the whole body, with less of each', () => {
    const load = loadOf(workout({ title: 'Ben' }), know())
    expect(load.size).toBe(MUSCLES.length)
    expect(load.get('CHEST')).toBe(2)
  })
})

describe('longestWaiting', () => {
  it('prefers the day with the muscles that waited, or else the next one', () => {
    const plan = (name: string, exercise: string): Plan => ({
      id: name,
      programId: 'g',
      name,
      weekdays: [],
      exercises: [{ name: exercise, sets: 3, reps: 10 }],
    })
    const days = [plan('Legs', 'Squat'), plan('Chest', 'Push-up')]
    const states = (k: Knowledge) => muscleStates(k, '2026-12-21', '2026-12-27')
    expect(longestWaiting(days, states(know()), [])?.plan.name).toBe('Legs')
    const legs = know(workout({ muscles: ['GLUTES', 'FRONT_THIGH'] }))
    expect(longestWaiting(days, states(legs), [])?.plan.name).toBe('Chest')
    expect(longestWaiting([], states(legs), [])).toBeUndefined()
  })
})
