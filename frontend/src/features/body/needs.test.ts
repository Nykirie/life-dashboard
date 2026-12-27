import { describe, expect, it } from 'vitest'
import type { Meal } from '@/features/meals/api'
import { emptyDay } from './api'
import { foodShare, isGreatDay, justAte, needsOf } from './needs'

const good = { ...emptyDay('2026-12-27'), waterMl: 2000, sleepHours: 8 }
const macros = { calories: 0, protein: null, carbs: null, fat: null, fiber: null }
const meal = (calories: number | null, eaten = true) =>
  ({ eaten, total: { ...macros, calories } }) as Meal

describe('what the little person needs', () => {
  it('needs nothing after a good day', () => {
    expect(needsOf({ body: good, planned: true, workedOut: true, food: 1, hour: null })).toEqual({
      sleepy: false,
      thirsty: false,
      hungry: false,
      workout: false,
    })
  })

  it('needs everything after a hard day', () => {
    const body = { ...good, waterMl: 500, sleepHours: 5 }
    expect(needsOf({ body, planned: true, workedOut: false, food: 0.2, hour: null })).toEqual({
      sleepy: true,
      thirsty: true,
      hungry: true,
      workout: true,
    })
  })

  it.each([
    [7, 0, false],
    [14, 500, true],
    [14, 1000, false],
    [21, 1000, true],
  ])('expects more water as the day goes on: at %i with %i ml', (hour, waterMl, thirsty) => {
    const needs = needsOf({
      body: { ...good, waterMl },
      planned: true,
      workedOut: true,
      food: null,
      hour,
    })
    expect(needs.thirsty).toBe(thirsty)
  })

  it('is dressed for a workout only on a day that has one', () => {
    const day = { body: good, workedOut: false, food: 1, hour: null }
    expect(needsOf({ ...day, planned: true }).workout).toBe(true)
    expect(needsOf({ ...day, planned: false }).workout).toBe(false)
  })

  it('does not take a day without entries for a hungry and thirsty one', () => {
    const day = { body: { ...good, waterMl: 0 }, planned: true, workedOut: true, food: 0 }
    expect(needsOf({ ...day, hour: null })).toMatchObject({ thirsty: false, hungry: false })
    expect(needsOf({ ...day, hour: 14 })).toMatchObject({ thirsty: true, hungry: true })
  })

  it('is not sleepy when the sleep is not entered or is an hour short', () => {
    for (const sleepHours of [null, 7])
      expect(
        needsOf({
          body: { ...good, sleepHours },
          planned: true,
          workedOut: true,
          food: null,
          hour: 12,
        }).sleepy,
      ).toBe(false)
  })
})

describe('justAte', () => {
  const now = Date.parse('2026-12-27T11:30:00Z')
  const at = (mealType: Meal['mealType'], eatenAt: string | null) => [
    { ...meal(200), mealType, eatenAt },
  ]
  it.each([
    ['BREAKFAST', '2026-12-27T11:00:00Z', true],
    ['BREAKFAST', '2026-12-27T07:00:00Z', false],
    ['SNACK', '2026-12-27T10:00:00Z', true],
    ['SNACK', '2026-12-27T09:00:00Z', false],
    ['LUNCH', null, false],
  ] as const)('%s ticked at %s: %s', (mealType, eatenAt, expected) => {
    expect(justAte(at(mealType, eatenAt), now)).toBe(expected)
  })

  it('is not hungry right after a small breakfast, but is when the day is over', () => {
    const day = { body: good, planned: false, workedOut: false, food: 0.1, justAte: true }
    expect(needsOf({ ...day, hour: 11 }).hungry).toBe(false)
    expect(needsOf({ ...day, justAte: false, hour: 11 }).hungry).toBe(true)
    expect(needsOf({ ...day, hour: null }).hungry).toBe(true)
  })
})

describe('foodShare', () => {
  const eaten = { ...macros, calories: 850 }
  it('goes by calories when they are known', () => {
    expect(foodShare({ entries: [meal(850), meal(900, false)], eaten }, 1700)).toBe(0.5)
  })
  it('counts the meals when a meal has no calories or there is no goal', () => {
    expect(foodShare({ entries: [meal(850), meal(null)], eaten }, 1700)).toBeCloseTo(2 / 3)
    expect(foodShare({ entries: [meal(850)], eaten }, null)).toBeCloseTo(1 / 3)
  })
})

describe('isGreatDay', () => {
  const day = {
    body: { ...good, waterMl: 2000, sleepHours: 8 },
    planned: true,
    workedOut: true,
    food: 1,
  }
  it('needs the water, the sleep, the food and the planned workout', () => {
    expect(isGreatDay(day)).toBe(true)
    expect(isGreatDay({ ...day, food: null })).toBe(true)
    expect(isGreatDay({ ...day, workedOut: false })).toBe(false)
    expect(isGreatDay({ ...day, food: 0.5 })).toBe(false)
    expect(isGreatDay({ ...day, body: { ...day.body, waterMl: 1500 } })).toBe(false)
    expect(isGreatDay({ ...day, body: { ...day.body, sleepHours: null } })).toBe(false)
  })
})
