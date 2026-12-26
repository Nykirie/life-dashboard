import type { TFunction } from 'i18next'
import type { Habit } from './types'

/** Own habits show their name; starter ones are translated from their key. */
export const habitLabel = (t: TFunction, habit: Habit): string =>
  habit.name ?? t(`habits.system.${habit.systemKey}`)

export const frequencyLabel = (t: TFunction, habit: Habit): string =>
  habit.frequency === 'DAILY'
    ? t('habits.frequency.DAILY')
    : t('habits.timesPerWeek', { count: habit.weeklyTarget ?? 0 })
