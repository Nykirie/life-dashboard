import { ListPlus, Plus, X } from 'lucide-react'
import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { IconButton } from '@/components/ui/IconButton'
import { Input } from '@/components/ui/Field'
import { ExercisePicker } from './ExercisePicker'
import type { Exercise } from './api'
import { useExercises, useNames, useProgress } from './hooks'
import { inList } from './names'
import { withLastWeights } from './suggest'
import { toDraft } from './exerciseDraft'
import type { ExerciseDraft } from './exerciseDraft'

interface Props {
  rows: ExerciseDraft[]
  onChange: (rows: ExerciseDraft[]) => void
  withWeight?: boolean
  /** Offered while typing a name. */
  knownNames: string[]
}

export function ExerciseRows({ rows, onChange, withWeight, knownNames }: Props) {
  const { t } = useTranslation()
  const { show, keep } = useNames()
  const { data: exercises = [] } = useExercises()
  const { data: progress = [] } = useProgress()
  const [picking, setPicking] = useState(false)
  const listId = useId()
  const set = (key: number, change: Partial<ExerciseDraft>) =>
    onChange(rows.map((r) => (r.key === key ? { ...r, ...change } : r)))
  // An empty row at the end is for typing; the picked one takes its place.
  const pick = (exercise: Exercise) => {
    const [filled] = withLastWeights({ exercises: [exercise] }, progress)
    onChange([...rows.filter((r) => r.name.trim()), toDraft(filled, show)])
  }
  const picked = new Set(rows.map((r) => keep(r.name.trim()).toLowerCase()))
  const numbers = [
    { field: 'sets' as const, props: { required: true, min: 1, max: 50, step: 1 } },
    { field: 'reps' as const, props: { required: true, min: 1, max: 1000, step: 1 } },
    ...(withWeight
      ? [{ field: 'weight' as const, props: { min: 0, max: 9999, step: 'any' as const } }]
      : []),
  ]

  return (
    <fieldset className="space-y-3">
      <legend className="mb-1 text-sm font-medium">{t('fitness.exercises')}</legend>
      <datalist id={listId}>
        {knownNames.map((name) => (
          <option key={name} value={show(name)} />
        ))}
      </datalist>
      {rows.map((row, i) => (
        <div key={row.key} className="rounded-lg border border-line p-2">
          <div className="flex items-center gap-1">
            <Input
              aria-label={t('fitness.exerciseName', { number: i + 1 })}
              placeholder={t('fitness.exercise')}
              list={listId}
              maxLength={120}
              value={row.name}
              onChange={(e) => set(row.key, { name: e.target.value })}
            />
            <IconButton
              icon={X}
              label={t('fitness.removeExercise', { number: i + 1 })}
              onClick={() => onChange(rows.filter((r) => r !== row))}
            />
          </div>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {numbers.map(({ field, props }) => (
              <label key={field} className="text-xs text-muted">
                {t(
                  field === 'reps' && inList(keep(row.name), exercises)?.unit === 'SECONDS'
                    ? 'fitness.seconds'
                    : `fitness.${field}`,
                )}
                <Input
                  type="number"
                  inputMode="decimal"
                  {...props}
                  value={row[field]}
                  onChange={(e) => set(row.key, { [field]: e.target.value })}
                />
              </label>
            ))}
          </div>
        </div>
      ))}
      <div className="flex flex-wrap gap-2">
        {exercises.length > 0 && (
          <Button
            type="button"
            variant="secondary"
            aria-expanded={picking}
            className="inline-flex items-center gap-1"
            onClick={() => setPicking(!picking)}
          >
            <ListPlus size={16} aria-hidden /> {t('fitness.pickExercise')}
          </Button>
        )}
        <Button
          type="button"
          variant="secondary"
          className="inline-flex items-center gap-1"
          disabled={rows.length >= 50}
          onClick={() => onChange([...rows, toDraft()])}
        >
          <Plus size={16} aria-hidden /> {t('fitness.addExercise')}
        </Button>
      </div>
      {picking && (
        <ExercisePicker
          exercises={exercises}
          isPicked={(name) => picked.has(name.toLowerCase())}
          onPick={pick}
        />
      )}
    </fieldset>
  )
}
