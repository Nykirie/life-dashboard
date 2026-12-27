import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { Chip } from '@/components/ui/Chip'
import { Drawer } from '@/components/ui/Drawer'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { Field, Input } from '@/components/ui/Field'
import { FormActions } from '@/components/ui/FormActions'
import type { WeekStart } from '@/features/auth/api'
import { KINDS } from './api'
import type { TrainingSlot } from './api'
import { WeekdayChips } from './WeekdayChips'
import { useSlotMutations } from './hooks'

interface Props {
  /** Absent when creating. */
  slot?: TrainingSlot
  weekStart: WeekStart
  onClose: () => void
}

/** A training of the usual week: what, when, and whether it is sure. */
export function SlotForm({ slot, weekStart, onClose }: Props) {
  const { t } = useTranslation()
  const { save, remove } = useSlotMutations()
  const [kind, setKind] = useState(slot?.item.kind ?? 'CLASS')
  const [title, setTitle] = useState(slot?.item.title ?? '')
  const [startTime, setStartTime] = useState(slot?.item.startTime ?? '')
  const [regular, setRegular] = useState(slot?.regular ?? true)
  const [weekdays, setWeekdays] = useState(slot?.weekdays ?? [])
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const item = { kind, title: title.trim() || null, startTime: startTime || null }
    save.mutate({ id: slot?.id, input: { item, regular, weekdays } }, { onSuccess: onClose })
  }
  return (
    <Drawer title={t(slot ? 'fitness.editSlot' : 'fitness.newSlot')} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <div role="group" aria-label={t('fitness.kind')} className="flex flex-wrap gap-1.5">
          {KINDS.map((k) => (
            <Chip key={k} on={k === kind} onClick={() => setKind(k)}>
              {t(`fitness.kinds.${k}`)}
            </Chip>
          ))}
        </div>
        <Field label={t(`fitness.slotTitle.${kind}`)} hint={t('fitness.optional')}>
          {(p) => (
            <Input
              {...p}
              maxLength={120}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          )}
        </Field>
        <Field label={t('fitness.time')} hint={t('fitness.timeHint')}>
          {(p) => (
            <Input
              {...p}
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
            />
          )}
        </Field>
        <WeekdayChips weekStart={weekStart} value={weekdays} onChange={setWeekdays} />
        <fieldset>
          <legend className="mb-1.5 text-sm font-medium">{t('fitness.howOften')}</legend>
          <div className="flex flex-wrap gap-1.5">
            <Chip on={regular} onClick={() => setRegular(true)}>
              {t('fitness.usually')}
            </Chip>
            <Chip on={!regular} onClick={() => setRegular(false)}>
              {t('fitness.sometimes')}
            </Chip>
          </div>
        </fieldset>
        <ErrorNote error={save.error ?? remove.error} />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <FormActions
            save={t('common.save')}
            busy={save.isPending || remove.isPending || weekdays.length === 0}
            onCancel={onClose}
          />
          {slot && (
            <Button
              type="button"
              variant="secondary"
              className="text-red-700"
              disabled={remove.isPending}
              onClick={() => remove.mutate(slot.id, { onSuccess: onClose })}
            >
              {t('fitness.removeSlot')}
            </Button>
          )}
        </div>
      </form>
    </Drawer>
  )
}
