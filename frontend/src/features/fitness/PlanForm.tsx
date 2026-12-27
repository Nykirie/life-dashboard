import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Drawer } from '@/components/ui/Drawer'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { Field, Input } from '@/components/ui/Field'
import { FormActions } from '@/components/ui/FormActions'
import type { WeekStart } from '@/features/auth/api'
import { ExerciseRows } from './ExerciseRows'
import { WeekdayChips } from './WeekdayChips'
import { fromDrafts, toDraft } from './exerciseDraft'
import type { Plan } from './api'
import { useNames, usePlanMutations, useSaveName } from './hooks'
import { otherLanguage, translationOf } from './names'

interface Props {
  /** The training day being edited; absent when creating. */
  plan?: Plan
  programId: string
  knownNames: string[]
  weekStart: WeekStart
  onClose: () => void
  onSaved?: (plan: Plan) => void
}

export function PlanForm({
  plan,
  programId,
  knownNames,
  weekStart,
  onClose,
  onSaved = onClose,
}: Props) {
  const { t } = useTranslation()
  const { save } = usePlanMutations()
  const saveName = useSaveName()
  const { names, show, keep } = useNames()
  const [name, setName] = useState(plan?.name ?? '')
  const before = translationOf(plan?.name ?? '', names) ?? ''
  const [translation, setTranslation] = useState(before)
  const [weekdays, setWeekdays] = useState(plan?.weekdays ?? [])
  const [rows, setRows] = useState(() =>
    plan ? plan.exercises.map((e) => toDraft(e, show)) : [toDraft()],
  )

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (translation.trim() !== before || (translation.trim() && name.trim() !== plan?.name)) {
      try {
        // A renamed day takes its translation along.
        if (before && plan && plan.name !== name.trim()) {
          await saveName.mutateAsync({ name: plan.name, translation: '' })
        }
        await saveName.mutateAsync({ name, translation })
      } catch {
        return
      }
    }
    const exercises = fromDrafts(rows, keep).map(({ name, sets, reps }) => ({ name, sets, reps }))
    save.mutate(
      { id: plan?.id, input: { programId, name, exercises, weekdays } },
      { onSuccess: onSaved },
    )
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
        <Field label={t(`fitness.nameIn.${otherLanguage(name)}`)} hint={t('fitness.optional')}>
          {(p) => (
            <Input
              {...p}
              maxLength={120}
              value={translation}
              onChange={(e) => setTranslation(e.target.value)}
            />
          )}
        </Field>
        <WeekdayChips weekStart={weekStart} value={weekdays} onChange={setWeekdays} />
        <ExerciseRows rows={rows} onChange={setRows} knownNames={knownNames} />
        <ErrorNote error={saveName.error ?? save.error} />
        <FormActions
          save={t('save.plan')}
          busy={save.isPending || saveName.isPending}
          onCancel={onClose}
        />
      </form>
    </Drawer>
  )
}
