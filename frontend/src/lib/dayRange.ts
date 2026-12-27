import type { Query, QueryKey } from '@tanstack/react-query'
import { addDays, format, parseISO } from 'date-fns'

const SPARE_DAYS = 7
const shift = (date: string, by: number) => format(addDays(parseISO(date), by), 'yyyy-MM-dd')

/**
 * Loads some days more than are shown, on both sides. When the days move, the old answer stays
 * until the new one comes, but only if it has all the days that are shown now.
 */
export function dayRange<T>(
  key: QueryKey,
  from: string,
  to: string,
  load: (from: string, to: string) => Promise<T>,
) {
  const first = shift(from, -SPARE_DAYS)
  const last = shift(to, SPARE_DAYS)
  return {
    queryKey: [...key, first, last],
    queryFn: () => load(first, last),
    placeholderData: (previous: T | undefined, query: Query<T, Error, T> | undefined) => {
      const [had, until] = (query?.queryKey.slice(-2) ?? []) as string[]
      return had <= from && until >= to ? previous : undefined
    },
  }
}
