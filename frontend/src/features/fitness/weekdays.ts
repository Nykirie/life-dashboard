import { addDays, format, parseISO } from 'date-fns'
import type { WeekStart } from '@/features/auth/api'

export const WEEKDAYS = [
  'MONDAY',
  'TUESDAY',
  'WEDNESDAY',
  'THURSDAY',
  'FRIDAY',
  'SATURDAY',
  'SUNDAY',
] as const
export type Weekday = (typeof WEEKDAYS)[number]

/** A date on that weekday, for writing its name. */
export const sampleDate = (day: Weekday) =>
  format(addDays(parseISO('2024-01-01'), WEEKDAYS.indexOf(day)), 'yyyy-MM-dd')

export const weekdaysFrom = (start: WeekStart): Weekday[] =>
  start === 'SUNDAY' ? ['SUNDAY', ...WEEKDAYS.slice(0, 6)] : [...WEEKDAYS]

export const weekdayOf = (date: string): Weekday => WEEKDAYS[(parseISO(date).getDay() + 6) % 7]
