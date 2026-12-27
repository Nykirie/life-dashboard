import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Chip } from '@/components/ui/Chip'
import { Drawer } from '@/components/ui/Drawer'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { Field, Input, Textarea } from '@/components/ui/Field'
import { FormActions } from '@/components/ui/FormActions'
import { numberText, parseNumber } from '@/lib/numbers'
import { ExerciseRows } from './ExerciseRows'
import { PlanPicker } from './PlanPicker'
import { KINDS } from './api'
import type { ExerciseProgress, Kind, Plan, Program, WorkoutInput } from './api'
import { fromDrafts, toDraft } from './exerciseDraft'
import { MuscleChips } from './MuscleChips'
import { useKnowledge, useNames, useWorkoutMutations } from './hooks'
import { musclesByDefault } from './muscles'
import { withLastWeights } from './suggest'
import { paceOf } from './useWorkoutText'

interface Props {
  /** Absent for a new workout. */
  id?: string
  initial: WorkoutInput
  today: string
  plans: Plan[]
  programs: Program[]
  progress: ExerciseProgress[]
  knownNames: string[]
  onClose: () => void
}

export function WorkoutForm({
  id,
  initial,
  today,
  plans,
  programs,
  progress,
  knownNames,
  onClose,
}: Props) {
  const { t } = useTranslation()
  const { save } = useWorkoutMutations()
  const { show, keep } = useNames()
  const [kind, setKind] = useState(initial.kind)
  const [planId, setPlanId] = useState(initial.planId)
  const [km, setKm] = useState(numberText(initial.distanceKm))
  const [title, setTitle] = useState(show(initial.title))
  const [date, setDate] = useState(initial.date)
  const [minutes, setMinutes] = useState(numberText(initial.durationMinutes))
  const [notes, setNotes] = useState(initial.notes ?? '')
  const [rows, setRows] = useState(() => initial.exercises.map((e) => toDraft(e, show)))

  const [chosen, setChosen] = useState(initial.muscles)
  const knowledge = useKnowledge(today)

  const exercises = kind === 'GYM' ? fromDrafts(rows, keep) : []
  const usual = musclesByDefault({ kind, title, exercises }, knowledge)
  const muscles = chosen ?? usual ?? []

  const pace = paceOf(parseNumber(minutes), parseNumber(km))

  // A name that was only the kind, or empty, follows the kind; one that was typed stays.
  const chooseKind = (next: Kind) => {
    if (!title.trim() || KINDS.some((k) => title === t(`fitness.kinds.${k}`))) {
      setTitle(next === 'RUN' || next === 'STRETCH' ? t(`fitness.kinds.${next}`) : '')
    }
    setKind(next)
    setChosen(null)
  }
  const choosePlan = (plan: Plan | null) => {
    setPlanId(plan?.id ?? null)
    setChosen(null)
    setTitle(plan ? show(plan.name) : '')
    setRows(plan ? withLastWeights(plan, progress).map((e) => toDraft(e, show)) : [toDraft()])
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const input: WorkoutInput = {
      kind,
      date,
      title: keep(title),
      planId: kind === 'GYM' ? planId : null,
      durationMinutes: parseNumber(minutes),
      distanceKm: kind === 'RUN' ? parseNumber(km) : null,
      notes: notes.trim() || null,
      // In the gym they keep following the exercises; a class is remembered for the next time.
      muscles: chosen ?? (kind !== 'GYM' && usual ? usual : null),
      exercises,
    }
    save.mutate({ id, input }, { onSuccess: onClose })
  }

  return (
    <Drawer title={t(id ? 'fitness.editWorkout' : 'fitness.newWorkout')} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <div role="group" aria-label={t('fitness.kind')} className="flex flex-wrap gap-1.5">
          {KINDS.map((k) => (
            <Chip key={k} on={k === kind} onClick={() => chooseKind(k)}>
              {t(`fitness.kinds.${k}`)}
            </Chip>
          ))}
        </div>
        {kind === 'GYM' && plans.length > 0 && (
          <Field label={t('fitness.fromProgram')}>
            {(p) => (
              <PlanPicker
                id={p.id}
                programs={programs}
                plans={plans}
                value={planId}
                onChange={choosePlan}
              />
            )}
          </Field>
        )}
        <Field label={t('fitness.title')}>
          {(p) => (
            <Input
              {...p}
              required
              pattern=".*\S.*"
              maxLength={120}
              placeholder={t(`fitness.titleHint.${kind}`)}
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
        {kind === 'RUN' && (
          <Field
            label={t('fitness.distance')}
            hint={pace ? t('fitness.paceValue', { pace }) : undefined}
          >
            {(p) => (
              <Input
                {...p}
                type="number"
                inputMode="decimal"
                min={0.01}
                max={9999}
                step="0.01"
                value={km}
                onChange={(e) => setKm(e.target.value)}
              />
            )}
          </Field>
        )}
        {kind === 'GYM' && (
          <ExerciseRows rows={rows} onChange={setRows} withWeight knownNames={knownNames} />
        )}
        <fieldset>
          <legend className="mb-1.5 text-sm font-medium">{t('fitness.whatTrained')}</legend>
          <MuscleChips value={muscles} onChange={setChosen} />
          <p className="mt-1.5 text-xs text-muted">{t(`fitness.trainedHint.${kind}`)}</p>
        </fieldset>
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
