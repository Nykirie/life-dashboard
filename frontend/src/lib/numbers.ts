/** At most one decimal, in the user's language; a dash when there is no value. */
export const formatNumber = (value: number | null, language: string): string =>
  value === null ? '—' : new Intl.NumberFormat(language, { maximumFractionDigits: 1 }).format(value)

/** The number typed in a field, or null when it is empty or not a number. */
export function parseNumber(text: string): number | null {
  const value = Number(text.trim().replace(',', '.'))
  return text.trim() === '' || Number.isNaN(value) ? null : value
}

export const numberText = (value: number | null): string => (value === null ? '' : String(value))
