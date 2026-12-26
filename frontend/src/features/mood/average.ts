import type { MoodDay, Scale } from './api'

export function average(entries: MoodDay[], scale: Scale): number | null {
  const ratings = entries.flatMap((e) => e[scale] ?? [])
  return ratings.length === 0 ? null : ratings.reduce((a, b) => a + b, 0) / ratings.length
}

/** One decimal in the user's language ("4,3"), or a dash when no day was rated. */
export const formatAverage = (value: number | null, language: string): string =>
  value === null
    ? '—'
    : new Intl.NumberFormat(language, {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      }).format(value)
