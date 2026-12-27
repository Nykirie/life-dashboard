import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Drawer } from '@/components/ui/Drawer'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { Field, Input } from '@/components/ui/Field'
import { FormActions } from '@/components/ui/FormActions'
import type { Goal, GoalStep } from './api'
import { useStepMutations } from './hooks'

interface Props {
  goal: Goal
  /** The step being edited; absent when adding. */
  step?: GoalStep
  /** Group filled in for a new step. */
  group?: string | null
  onClose: () => void
}

export function StepForm({ goal, step, group, onClose }: Props) {
  const { t } = useTranslation()
  const listId = useId()
  const { save } = useStepMutations()
  const [text, setText] = useState(step?.text ?? '')
  const [groupTitle, setGroupTitle] = useState(step?.groupTitle ?? group ?? '')
  const groups = [...new Set(goal.steps.flatMap((s) => s.groupTitle ?? []))]

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const input = {
      text: text.trim(),
      groupTitle: groupTitle.trim() || null,
      done: step?.done ?? false,
    }
    save.mutate({ goalId: goal.id, id: step?.id, input }, { onSuccess: onClose })
  }

  return (
    <Drawer title={t(step ? 'goals.step.edit' : 'goals.step.new')} onClose={onClose}>
      <form className="space-y-4" onSubmit={submit}>
        <Field label={t('goals.step.text')}>
          {(p) => (
            <Input
              autoFocus
              {...p}
              required
              pattern=".*\S.*"
              value={text}
              maxLength={300}
              onChange={(e) => setText(e.target.value)}
            />
          )}
        </Field>
        <Field label={t('goals.step.group')}>
          {(p) => (
            <Input
              {...p}
              list={listId}
              value={groupTitle}
              maxLength={200}
              onChange={(e) => setGroupTitle(e.target.value)}
            />
          )}
        </Field>
        <datalist id={listId}>
          {groups.map((g) => (
            <option key={g} value={g} />
          ))}
        </datalist>
        <ErrorNote error={save.error} />
        <FormActions save={t('save.step')} busy={save.isPending} onCancel={onClose} />
      </form>
    </Drawer>
  )
}
