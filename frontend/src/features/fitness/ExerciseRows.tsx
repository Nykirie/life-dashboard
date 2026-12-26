import { Plus, X } from 'lucide-react'
import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { IconButton } from '@/components/ui/IconButton'
import { Input } from '@/components/ui/Field'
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
  const listId = useId()
  const set = (key: number, change: Partial<ExerciseDraft>) =>
    onChange(rows.map((r) => (r.key === key ? { ...r, ...change } : r)))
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
          <option key={name} value={name} />
        ))}
      </datalist>
      {rows.map((row, i) => (
        <div key={row.key} className="rounded-lg border border-sand-200 p-2">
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
              <label key={field} className="text-xs text-brown-600">
                {t(`fitness.${field}`)}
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
      <Button
        type="button"
        variant="secondary"
        className="inline-flex items-center gap-1"
        disabled={rows.length >= 50}
        onClick={() => onChange([...rows, toDraft()])}
      >
        <Plus size={16} aria-hidden /> {t('fitness.addExercise')}
      </Button>
    </fieldset>
  )
}
