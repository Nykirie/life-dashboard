import {
  addDays,
  addMonths,
  addWeeks,
  endOfMonth,
  endOfWeek,
  format,
  parseISO,
  startOfMonth,
  startOfWeek,
} from 'date-fns'
import type { Locale } from 'date-fns'
import type { WeekStart } from '@/features/auth/api'

export type View = 'day' | 'week' | 'month' | 'inbox'
export const VIEWS: View[] = ['day', 'week', 'month', 'inbox']

const ISO = 'yyyy-MM-dd'
const iso = (d: Date) => format(d, ISO)
const weekOptions = (ws: WeekStart) => ({
  weekStartsOn: ws === 'SUNDAY' ? (0 as const) : (1 as const),
})

export const isIsoDate = (value: string | null): value is string =>
  value !== null && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(parseISO(value).getTime())

/** Today's date in the user's time zone as `yyyy-MM-dd` (BR-GEN-2). */
export function todayIn(timeZone: string): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
}

export const weekStartOf = (date: string, ws: WeekStart) =>
  iso(startOfWeek(parseISO(date), weekOptions(ws)))

export const monthStartOf = (date: string) => iso(startOfMonth(parseISO(date)))

export function weekDays(date: string, ws: WeekStart): string[] {
  const start = startOfWeek(parseISO(date), weekOptions(ws))
  return Array.from({ length: 7 }, (_, i) => iso(addDays(start, i)))
}

/** Whole weeks covering the month, so the grid has no gaps. */
export function monthGrid(date: string, ws: WeekStart): string[][] {
  const first = startOfWeek(startOfMonth(parseISO(date)), weekOptions(ws))
  const last = endOfWeek(endOfMonth(parseISO(date)), weekOptions(ws))
  const weeks: string[][] = []
  for (let day = first; day <= last; day = addWeeks(day, 1)) {
    weeks.push(Array.from({ length: 7 }, (_, i) => iso(addDays(day, i))))
  }
  return weeks
}

/** Date range to load for a view. Day also loads its week and month, which hold the WEEK/MONTH tasks. */
export function viewRange(view: View, date: string, ws: WeekStart): { from: string; to: string } {
  const d = parseISO(date)
  const week = {
    from: iso(startOfWeek(d, weekOptions(ws))),
    to: iso(endOfWeek(d, weekOptions(ws))),
  }
  const month = { from: iso(startOfMonth(d)), to: iso(endOfMonth(d)) }
  switch (view) {
    case 'week':
      return week
    case 'month': {
      const grid = monthGrid(date, ws)
      return { from: grid[0][0], to: grid[grid.length - 1][6] }
    }
    default:
      return {
        from: week.from < month.from ? week.from : month.from,
        to: week.to > month.to ? week.to : month.to,
      }
  }
}

export function shiftDate(view: View, date: string, direction: 1 | -1): string {
  const d = parseISO(date)
  if (view === 'week') return iso(addWeeks(d, direction))
  if (view === 'month') return iso(addMonths(d, direction))
  return iso(addDays(d, direction))
}

export function periodLabel(view: View, date: string, ws: WeekStart, locale: Locale): string {
  const d = parseISO(date)
  if (view === 'month') return format(d, 'LLLL yyyy', { locale })
  if (view === 'week') {
    const days = weekDays(date, ws)
    return `${format(parseISO(days[0]), 'd MMM', { locale })} – ${format(parseISO(days[6]), 'd MMM yyyy', { locale })}`
  }
  return format(d, 'EEEE, d MMMM yyyy', { locale })
}

export const formatDay = (date: string, pattern: string, locale: Locale) =>
  format(parseISO(date), pattern, { locale })

/** Droppable ids of the week view. */
export const WEEK_STRIP = 'week'
export const dayId = (date: string) => `day:${date}`
