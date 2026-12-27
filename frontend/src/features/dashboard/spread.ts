import type { WeekStart } from '@/features/auth/api'
import { shiftDate, weekDays } from '@/features/tasks/dates'
import type { Task } from '@/features/tasks/types'

/** The days that are left of the week; on its last day, the whole next one. */
export function daysAhead(today: string, weekStart: WeekStart): string[] {
  const left = weekDays(today, weekStart).filter((day) => day > today)
  return left.length > 0 ? left : weekDays(shiftDate('day', today, 1), weekStart)
}

/** Gives every task a day: each time the one with the least to do, the earliest of equal ones. */
export function spread(tasks: Task[], days: string[], planned: Task[]): Map<string, string> {
  const load = new Map(days.map((day) => [day, 0]))
  const add = (day: string) => load.set(day, (load.get(day) ?? 0) + 1)
  for (const { horizon, plannedDate, status } of planned) {
    if (horizon === 'DAY' && status !== 'DONE' && plannedDate && load.has(plannedDate)) {
      add(plannedDate)
    }
  }
  return new Map(
    tasks.map(({ id }) => {
      const day = days.reduce((best, x) => (load.get(x)! < load.get(best)! ? x : best))
      add(day)
      return [id, day]
    }),
  )
}
