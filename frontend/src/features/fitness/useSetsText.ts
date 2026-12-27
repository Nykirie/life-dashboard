import { useTranslation } from 'react-i18next'
import { formatNumber } from '@/lib/numbers'
import type { WorkoutExercise } from './api'
import { useExercises } from './hooks'
import { inList } from './names'

/** "3 × 12 · 20 kg", or "3 × 45 sec" for what is held for a time. */
export function useSetsText() {
  const { t, i18n } = useTranslation()
  const { data: exercises = [] } = useExercises()
  return ({ name, sets, reps, weightKg = null }: Partial<WorkoutExercise> & { name: string }) => {
    const timed = inList(name, exercises)?.unit === 'SECONDS'
    const amount = timed ? t('fitness.secondsValue', { value: reps }) : reps
    const weight =
      weightKg !== null && t('fitness.kg', { value: formatNumber(weightKg, i18n.language) })
    return [`${sets} × ${amount}`, weight].filter(Boolean).join(' · ')
  }
}
