import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Chip } from '@/components/ui/Chip'
import { Drawer } from '@/components/ui/Drawer'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { Field, Input } from '@/components/ui/Field'
import { FormActions } from '@/components/ui/FormActions'
import type { WeekStart } from '@/features/auth/api'
import { formatDay } from '@/features/tasks/dates'
import { useDateLocale } from '@/lib/useDateLocale'
import { ExerciseRows } from './ExerciseRows'
import { fromDrafts, toDraft } from './exerciseDraft'
import type { Plan } from './api'
import { usePlanMutations } from './hooks'
import { sampleDate, weekdaysFrom } from './weekdays'

interface Props {
  /** The training day being edited; absent when creating. */
  plan?: Plan
  knownNames: string[]
  weekStart: WeekStart
  onClose: () => void
}

export function PlanForm({ plan, knownNames, weekStart, onClose }: Props) {
  const { t } = useTranslation()
  const locale = useDateLocale()
  const { save } = usePlanMutations()
  const [name, setName] = useState(plan?.name ?? '')
  const [weekdays, setWeekdays] = useState(plan?.weekdays ?? [])
  const [rows, setRows] = useState(() => (plan ? plan.exercises.map(toDraft) : [toDraft()]))

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const exercises = fromDrafts(rows).map(({ name, sets, reps }) => ({ name, sets, reps }))
    save.mutate({ id: plan?.id, input: { name, exercises, weekdays } }, { onSuccess: onClose })
  }

  return (
    <Drawer title={t(plan ? 'fitness.editPlan' : 'fitness.newPlan')} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <Field label={t('fitness.planName')}>
          {(p) => (
            <Input
              {...p}
              autoFocus
              required
              pattern=".*\S.*"
              maxLength={120}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          )}
        </Field>
        <fieldset>
          <legend className="mb-1.5 text-sm font-medium">{t('fitness.weekdays')}</legend>
          <div className="flex flex-wrap gap-1.5">
            {weekdaysFrom(weekStart).map((day) => {
              const on = weekdays.includes(day)
              return (
                <Chip
                  key={day}
                  on={on}
                  onClick={() =>
                    setWeekdays(on ? weekdays.filter((d) => d !== day) : [...weekdays, day])
                  }
                >
                  {formatDay(sampleDate(day), 'EEE', locale)}
                </Chip>
              )
            })}
          </div>
        </fieldset>
        <ExerciseRows rows={rows} onChange={setRows} knownNames={knownNames} />
        <ErrorNote error={save.error} />
        <FormActions save={t('save.plan')} busy={save.isPending} onCancel={onClose} />
      </form>
    </Drawer>
  )
}
