import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Drawer } from '@/components/ui/Drawer'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { Field, Input, Textarea } from '@/components/ui/Field'
import { FormActions } from '@/components/ui/FormActions'
import type { Program } from './api'
import { useProgramMutations } from './hooks'

interface Props {
  /** Absent when creating. */
  program?: Program
  onClose: () => void
  onSaved?: (program: Program) => void
}

export function ProgramForm({ program, onClose, onSaved = onClose }: Props) {
  const { t } = useTranslation()
  const { save } = useProgramMutations()
  const [name, setName] = useState(program?.name ?? '')
  const [notes, setNotes] = useState(program?.notes ?? '')
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const input = { name, notes: notes.trim() || null, enabled: program?.enabled ?? true }
    save.mutate({ id: program?.id, input }, { onSuccess: onSaved })
  }
  return (
    <Drawer title={t(program ? 'fitness.editProgram' : 'fitness.newProgram')} onClose={onClose}>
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
        <Field label={t('fitness.notes')}>
          {(p) => (
            <Textarea
              {...p}
              rows={3}
              maxLength={5000}
              placeholder={t('fitness.programNotesHint')}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          )}
        </Field>
        {!program && <p className="text-sm text-muted">{t('fitness.programThen')}</p>}
        <ErrorNote error={save.error} />
        <FormActions save={t('save.program')} busy={save.isPending} onCancel={onClose} />
      </form>
    </Drawer>
  )
}
