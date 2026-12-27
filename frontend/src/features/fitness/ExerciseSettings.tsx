import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router-dom'
import { Chip } from '@/components/ui/Chip'
import { SavedExercises } from './SavedExercises'
import { SavedStretches } from './SavedStretches'

/** Settings: the user's own exercises and stretches. */
export function ExerciseSettings() {
  const { t } = useTranslation()
  const [params, setParams] = useSearchParams()
  const stretches = params.get('show') === 'stretches'
  return (
    <div className="space-y-5">
      <div className="flex gap-1.5">
        <Chip on={!stretches} onClick={() => setParams({}, { replace: true })}>
          {t('fitness.exercises')}
        </Chip>
        <Chip on={stretches} onClick={() => setParams({ show: 'stretches' }, { replace: true })}>
          {t('fitness.stretches')}
        </Chip>
      </div>
      {stretches ? <SavedStretches /> : <SavedExercises />}
    </div>
  )
}
