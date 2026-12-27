import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiRequest } from '@/lib/apiClient'

export const SIZES = ['weightKg', 'bustCm', 'waistCm', 'hipsCm'] as const
export type Size = (typeof SIZES)[number]
/** null for what was not measured. */
export type Measurements = Record<Size, number | null>
export type MeasuredDay = Measurements & { date: string }

/** The same limits as on the server. */
export const LIMITS: Record<Size, [min: number, max: number]> = {
  weightKg: [20, 400],
  bustCm: [30, 300],
  waistCm: [30, 300],
  hipsCm: [30, 300],
}

export const measurementsApi = {
  /** From the oldest to the newest. */
  all: () => apiRequest<MeasuredDay[]>('/body/measurements'),
  save: (date: string, values: Measurements) =>
    apiRequest<void>(`/body/measurements/${date}`, { method: 'PUT', body: JSON.stringify(values) }),
}

const KEY = ['measurements'] as const

export const useMeasurements = () => useQuery({ queryKey: KEY, queryFn: measurementsApi.all })

export function useSaveMeasurements() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ date, values }: { date: string; values: Measurements }) =>
      measurementsApi.save(date, values),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  })
}

/** What was last measured until the date, and how it changed since the time before. */
export function latest(days: MeasuredDay[], size: Size, date: string) {
  const known = days.flatMap((day) => {
    const value = day[size]
    return value !== null && day.date <= date ? [{ date: day.date, value }] : []
  })
  const last = known.at(-1)
  const before = known.at(-2)
  return last && { ...last, change: before ? last.value - before.value : null, since: before?.date }
}

/** Kilograms by the square of the height in metres. */
export function bmi(days: MeasuredDay[], date: string, heightCm: number): number | null {
  const weight = latest(days, 'weightKg', date)
  return weight ? weight.value / (heightCm / 100) ** 2 : null
}
