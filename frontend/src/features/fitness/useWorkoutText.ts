import { useTranslation } from 'react-i18next'
import { formatNumber } from '@/lib/numbers'
import { useNames } from './hooks'
import type { Workout } from './api'

/** Minutes for a kilometre as "5:30", or null when it is not known. */
export function paceOf(minutes: number | null, km: number | null): string | null {
  if (!minutes || !km) return null
  const seconds = Math.round((minutes * 60) / km)
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}

/** What there is to say after the name: the minutes, the distance and the pace. */
export function useWorkoutDetails() {
  const { t, i18n } = useTranslation()
  return ({ durationMinutes, distanceKm }: Workout) => {
    const pace = paceOf(durationMinutes, distanceKm)
    return [
      durationMinutes !== null && t('body.minutes', { count: durationMinutes }),
      distanceKm !== null && t('fitness.km', { value: formatNumber(distanceKm, i18n.language) }),
      pace && t('fitness.paceValue', { pace }),
    ].filter((part): part is string => Boolean(part))
  }
}

export function useWorkoutText() {
  const details = useWorkoutDetails()
  const { show } = useNames()
  return (workout: Workout) => [show(workout.title), ...details(workout)].join(' · ')
}
