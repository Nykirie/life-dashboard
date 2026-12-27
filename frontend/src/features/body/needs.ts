import type { MealWeek } from '@/features/meals/api'
import { SLEEP_GOAL_HOURS, WATER_GOAL_ML } from './api'
import type { BodyDay } from './api'

export interface Needs {
  sleepy: boolean
  thirsty: boolean
  hungry: boolean
  /** Dressed for the planned workout that has not been done yet. */
  workout: boolean
}

type FoodDay = Pick<MealWeek['days'][number], 'entries' | 'eaten'>

/** An hour less than the goal is still a good night. */
const ENOUGH_SLEEP = SLEEP_GOAL_HOURS - 1
/** A little behind is fine. */
const ENOUGH = 0.75
const MEALS_A_DAY = 3

/** How much of the day's water and food should be behind us by this hour: nothing at 8, all by 20. */
const expectedBy = (hour: number) => Math.min(Math.max((hour - 8) / 12, 0), 1)

/** Every eaten meal has its calories. */
export const caloriesKnown = ({ entries }: FoodDay) =>
  entries.every((e) => !e.eaten || e.total.calories !== null)

/** By calories, or by the number of meals when the calories are not known. */
export function foodShare(day: FoodDay, goal: number | null) {
  return goal && caloriesKnown(day)
    ? (day.eaten.calories ?? 0) / goal
    : day.entries.filter((e) => e.eaten).length / MEALS_A_DAY
}

const HOUR = 3_600_000

/** A meal is enough for four hours and a snack for two, however small they were. */
export const justAte = (entries: FoodDay['entries'], now: number) =>
  entries.some(
    ({ mealType, eatenAt }) =>
      eatenAt !== null && now - Date.parse(eatenAt) < (mealType === 'SNACK' ? 2 : 4) * HOUR,
  )

interface Day {
  body: BodyDay
  /** There is a workout for this day, other than stretching. */
  planned: boolean
  workedOut: boolean
  /** null when food is not tracked. */
  food: number | null
  /** Ate a little while ago, so it is full whatever the day adds up to. */
  justAte?: boolean
  /** The hour now, or null for a day that is over. */
  hour: number | null
}

export function needsOf({ body, planned, workedOut, food, justAte = false, hour }: Day): Needs {
  const over = hour === null
  const enough = ENOUGH * (over ? 1 : expectedBy(hour))
  // Zero on a day that is over means that it was not entered.
  const short = (share: number) => share < enough && !(over && share === 0)
  return {
    sleepy: body.sleepHours !== null && body.sleepHours < ENOUGH_SLEEP,
    thirsty: short(body.waterMl / WATER_GOAL_ML),
    hungry: food !== null && short(food) && (over || !justAte),
    workout: planned && !workedOut,
  }
}

/** All the water, enough sleep and food, and the planned workout done. */
export const isGreatDay = ({ body, planned, workedOut, food }: Omit<Day, 'hour' | 'justAte'>) =>
  body.waterMl >= WATER_GOAL_ML &&
  body.sleepHours !== null &&
  body.sleepHours >= ENOUGH_SLEEP &&
  (food === null || food >= ENOUGH) &&
  (!planned || workedOut)
