import { addMonths, format, parseISO } from 'date-fns'

const FIRST_MONTH = '2000-01'

/** Months are "yyyy-MM" strings, which also sort correctly. */
export const shiftMonth = (month: string, by: number): string =>
  format(addMonths(parseISO(`${month}-01`), by), 'yyyy-MM')

export const isMonth = (value: string, currentMonth: string): boolean =>
  /^\d{4}-(0[1-9]|1[0-2])$/.test(value) && value >= FIRST_MONTH && value <= currentMonth

/** The month to look back on: the ending one in its last 3 days, the previous one in the first 5 of the next. */
export function monthToReflectOn(today: string): string | null {
  const month = today.slice(0, 7)
  if (Number(today.slice(8)) <= 5) return shiftMonth(month, -1)
  const inThreeDays = format(
    new Date(Number(today.slice(0, 4)), Number(today.slice(5, 7)) - 1, Number(today.slice(8)) + 3),
    'yyyy-MM',
  )
  return inThreeDays > month ? month : null
}
