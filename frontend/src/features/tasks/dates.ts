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

/** How much a page shows at once. */
export type Period = 'day' | 'week' | 'month'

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

export function shiftDate(period: Period, date: string, by: number): string {
  const d = parseISO(date)
  if (period === 'week') return iso(addWeeks(d, by))
  if (period === 'month') return iso(addMonths(d, by))
  return iso(addDays(d, by))
}

export function periodLabel(period: Period, date: string, ws: WeekStart, locale: Locale): string {
  const d = parseISO(date)
  if (period === 'month') return format(d, 'LLLL yyyy', { locale })
  if (period === 'week') {
    const days = weekDays(date, ws)
    return `${format(parseISO(days[0]), 'd MMM', { locale })} – ${format(parseISO(days[6]), 'd MMM yyyy', { locale })}`
  }
  return format(d, 'EEEE, d MMMM yyyy', { locale })
}

export const formatDay = (date: string, pattern: string, locale: Locale) =>
  format(parseISO(date), pattern, { locale })

/** Droppable ids of the week view. */
export const WEEK_STRIP = 'week'
export const NO_DATE = 'no-date'
export const dayId = (date: string) => `day:${date}`
