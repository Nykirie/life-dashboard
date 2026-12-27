import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Drawer } from '@/components/ui/Drawer'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { Field, Input } from '@/components/ui/Field'
import { FormActions } from '@/components/ui/FormActions'
import { ExerciseRows } from './ExerciseRows'
import { fromDrafts, toDraft } from './exerciseDraft'
import type { Plan } from './api'
import { usePlanMutations } from './hooks'

interface Props {
  /** The training day being edited; absent when creating. */
  plan?: Plan
  knownNames: string[]
  onClose: () => void
}

export function PlanForm({ plan, knownNames, onClose }: Props) {
  const { t } = useTranslation()
  const { save } = usePlanMutations()
  const [name, setName] = useState(plan?.name ?? '')
  const [rows, setRows] = useState(() => (plan ? plan.exercises.map(toDraft) : [toDraft()]))

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const exercises = fromDrafts(rows).map(({ name, sets, reps }) => ({ name, sets, reps }))
    save.mutate({ id: plan?.id, input: { name, exercises } }, { onSuccess: onClose })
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
        <ExerciseRows rows={rows} onChange={setRows} knownNames={knownNames} />
        <ErrorNote error={save.error} />
        <FormActions save={t('save.plan')} busy={save.isPending} onCancel={onClose} />
      </form>
    </Drawer>
  )
}
