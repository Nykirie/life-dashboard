import type { TFunction } from 'i18next'
import type { PercentBar } from '@/components/charts/PercentBars'
import type { Habit, HabitRate } from './types'

/** Own habits show their name; starter ones are translated from their key. */
export const habitLabel = (t: TFunction, habit: Habit): string =>
  habit.name ?? t(`habits.system.${habit.systemKey}`)

export const frequencyLabel = (t: TFunction, habit: Habit): string =>
  habit.frequency === 'DAILY'
    ? t('habits.frequency.DAILY')
    : t('habits.timesPerWeek', { count: habit.weeklyTarget ?? 0 })

/** One bar of a habit: "1 of 6" and the percent. */
export const habitBar = (t: TFunction, { habit, done, planned, rate }: HabitRate): PercentBar => ({
  id: habit.id,
  label: `${habit.icon}\u2002${habitLabel(t, habit)}`,
  detail:
    planned > 0
      ? t(habit.frequency === 'DAILY' ? 'habits.daysOf' : 'habits.timesOf', {
          done,
          count: planned,
        })
      : undefined,
  value: rate,
})
