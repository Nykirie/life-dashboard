import { useTranslation } from 'react-i18next'
import { Chip } from '@/components/ui/Chip'
import { MUSCLES } from './api'
import type { Muscle } from './api'
import { GROUPS, GROUP_NAMES, isFullBody, toggleGroup, toggleMuscle } from './muscles'

interface Props {
  value: Muscle[]
  onChange: (value: Muscle[]) => void
}

/** The muscles by group; a group or the whole body is chosen at once. */
export function MuscleChips({ value, onChange }: Props) {
  const { t } = useTranslation()
  return (
    <div className="space-y-3">
      <Chip on={isFullBody(value)} onClick={() => onChange(toggleGroup(value, MUSCLES))}>
        {t('fitness.fullBody')}
      </Chip>
      {GROUP_NAMES.map((group) => (
        <div key={group}>
          <label className="mb-1.5 inline-flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              className="size-4 accent-accent"
              checked={GROUPS[group].every((m) => value.includes(m))}
              onChange={() => onChange(toggleGroup(value, GROUPS[group]))}
            />
            {t(`fitness.group.${group}`)}
          </label>
          <div className="flex flex-wrap gap-1.5">
            {GROUPS[group].map((muscle) => (
              <Chip
                key={muscle}
                on={value.includes(muscle)}
                onClick={() => onChange(toggleMuscle(value, muscle))}
              >
                {t(`fitness.muscle.${muscle}`)}
              </Chip>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
