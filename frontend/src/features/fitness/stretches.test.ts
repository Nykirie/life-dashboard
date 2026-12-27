import { describe, expect, it } from 'vitest'
import type { Area, Muscle, Stretch } from './api'
import { stretchesAfter, zonesOf } from './stretches'

const stretch = (name: string, areas: Area[], benefits: string | null = null): Stretch => ({
  id: name,
  name,
  description: null,
  benefits,
  areas,
})

describe('zonesOf', () => {
  it('takes the muscle of the leg from the words', () => {
    expect(zonesOf(stretch('Standing Quad Stretch', ['LEGS']))).toEqual(['FRONT_THIGH'])
    expect(zonesOf(stretch('Downward Dog', ['LEGS'], 'Calves and hamstrings'))).toEqual([
      'BACK_THIGH',
      'CALVES',
    ])
    expect(
      zonesOf({ ...stretch('Quad', ['LEGS'], 'Quadriceps'), description: 'Towards the glutes' }),
    ).toEqual(['FRONT_THIGH'])
  })

  it('takes the whole part when the words say nothing', () => {
    expect(zonesOf(stretch('Something', ['LEGS']))).toEqual(['FRONT_THIGH', 'BACK_THIGH', 'CALVES'])
    expect(zonesOf(stretch('Heel drop', ['FEET'], 'Achilles tendon'))).toEqual(['FEET', 'CALVES'])
    expect(zonesOf(stretch('Tilt', ['NECK']))).toEqual(['NECK'])
  })
})

describe('stretchesAfter', () => {
  const all = [
    stretch('Quads', ['LEGS'], 'Quads'),
    stretch('Hamstrings', ['LEGS'], 'Hamstrings'),
    stretch('Chest', ['CHEST']),
    stretch('Cat', ['UPPER_BACK']),
    stretch('Cobra', ['CORE']),
    stretch('Doorway', ['CHEST']),
    stretch('Tilt', ['NECK']),
  ]
  const names = (load: [Muscle, number][], turn = 0) =>
    stretchesAfter(new Map(load), all, turn).map((s) => s.stretch.name)

  it('starts with the heaviest muscle and leaves out what was not trained', () => {
    expect(
      names([
        ['FRONT_THIGH', 4],
        ['BACK_THIGH', 8],
        ['CORE', 3],
      ]),
    ).toEqual(['Hamstrings', 'Cobra', 'Quads'])
  })

  it('covers every group, with another choice on another day', () => {
    const body: [Muscle, number][] = [
      ['CHEST', 2],
      ['LATS', 2],
      ['MID_BACK', 2],
      ['FRONT_THIGH', 2],
      ['CORE', 2],
    ]
    expect(names(body)).toEqual(['Chest', 'Cat', 'Quads', 'Cobra', 'Doorway'])
    expect(names(body, 1)[0]).toBe('Doorway')
  })
})
