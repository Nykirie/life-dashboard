import type { Dashboard } from '@/features/dashboard/types'
import type { HabitMonth } from './types'

export interface Toggle {
  id: string
  date: string
  done: boolean
}

/** The home data as it will be once the server has saved the check. Today only ever extends a daily streak. */
export function toggleInDashboard(data: Dashboard, { id, date, done }: Toggle): Dashboard {
  const target = data.habits.find((h) => h.habit.id === id)
  if (data.date !== date || !target || target.done === done) return data
  const step = done ? 1 : -1
  const daily = target.habit.frequency === 'DAILY'
  return {
    ...data,
    habits: data.habits.map((h) =>
      h === target
        ? {
            ...h,
            done,
            currentStreak: daily ? h.currentStreak + step : h.currentStreak,
            weekCount: h.weekCount === null ? null : h.weekCount + step,
          }
        : h,
    ),
    habitProgress: daily
      ? { ...data.habitProgress, done: data.habitProgress.done + step }
      : data.habitProgress,
  }
}

/** Only the cell changes at once; streaks and percentages follow from the server. */
export function toggleInMonth(data: HabitMonth, { id, date, done }: Toggle): HabitMonth {
  if (!date.startsWith(data.month)) return data
  return {
    ...data,
    habits: data.habits.map((row) =>
      row.habit.id === id
        ? {
            ...row,
            doneDates: done
              ? [...new Set([...row.doneDates, date])]
              : row.doneDates.filter((d) => d !== date),
          }
        : row,
    ),
  }
}
