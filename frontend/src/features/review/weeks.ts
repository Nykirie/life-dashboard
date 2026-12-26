import type { WeekStart } from '@/features/auth/api'
import { shiftDate, weekDays, weekStartOf } from '@/features/tasks/dates'

/** The week to look back on: this one on its last day, the previous one on the day after. */
export function weekToReview(today: string, weekStart: WeekStart): string | null {
  const days = weekDays(today, weekStart)
  if (today === days[6]) return days[0]
  return today === days[0] ? shiftDate('week', today, -1) : null
}

/** Where unfinished work goes: the week after the reviewed one, but never into the past. */
export function weekAhead(reviewed: string, today: string, weekStart: WeekStart): string {
  const next = shiftDate('week', reviewed, 1)
  const current = weekStartOf(today, weekStart)
  return next < current ? current : next
}

/** Lines of the focus, without list marks and repetitions. */
export const focusLines = (text: string): string[] => [
  ...new Set(
    text
      .split('\n')
      .map((line) => line.replace(/^\s*([-•*]|\d+[.)])\s+/, '').trim())
      .filter(Boolean),
  ),
]
