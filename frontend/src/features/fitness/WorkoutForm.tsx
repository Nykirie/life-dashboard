import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Drawer } from '@/components/ui/Drawer'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { Field, Input, Textarea } from '@/components/ui/Field'
import { FormActions } from '@/components/ui/FormActions'
import { numberText, parseNumber } from '@/lib/numbers'
import { ExerciseRows } from './ExerciseRows'
import { fromDrafts, toDraft } from './exerciseDraft'
import type { WorkoutInput } from './api'
import { useWorkoutMutations } from './hooks'

interface Props {
  /** Absent for a new workout. */
  id?: string
  initial: WorkoutInput
  today: string
  knownNames: string[]
  onClose: () => void
}

export function WorkoutForm({ id, initial, today, knownNames, onClose }: Props) {
  const { t } = useTranslation()
  const { save } = useWorkoutMutations()
  const [title, setTitle] = useState(initial.title)
  const [date, setDate] = useState(initial.date)
  const [minutes, setMinutes] = useState(numberText(initial.durationMinutes))
  const [notes, setNotes] = useState(initial.notes ?? '')
  const [rows, setRows] = useState(() => initial.exercises.map(toDraft))

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const input: WorkoutInput = {
      date,
      title,
      planId: initial.planId,
      durationMinutes: parseNumber(minutes),
      notes: notes.trim() || null,
      exercises: fromDrafts(rows),
    }
    save.mutate({ id, input }, { onSuccess: onClose })
  }

  return (
    <Drawer title={t(id ? 'fitness.editWorkout' : 'fitness.newWorkout')} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <Field label={t('fitness.title')}>
          {(p) => (
            <Input
              {...p}
              required
              pattern=".*\S.*"
              maxLength={120}
              placeholder={t('fitness.titleHint')}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          )}
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t('fitness.date')}>
            {(p) => (
              <Input
                {...p}
                type="date"
                required
                max={today}
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            )}
          </Field>
          <Field label={t('fitness.duration')}>
            {(p) => (
              <Input
                {...p}
                type="number"
                min={1}
                max={1440}
                value={minutes}
                onChange={(e) => setMinutes(e.target.value)}
              />
            )}
          </Field>
        </div>
        <ExerciseRows rows={rows} onChange={setRows} withWeight knownNames={knownNames} />
        <Field label={t('fitness.notes')}>
          {(p) => (
            <Textarea
              {...p}
              rows={2}
              maxLength={5000}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          )}
        </Field>
        <ErrorNote error={save.error} />
        <FormActions save={t('save.workout')} busy={save.isPending} onCancel={onClose} />
      </form>
    </Drawer>
  )
}
