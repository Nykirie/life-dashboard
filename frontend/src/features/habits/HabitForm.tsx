import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'
import { Button } from '@/components/ui/Button'
import { Drawer } from '@/components/ui/Drawer'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { Field, Input, Select } from '@/components/ui/Field'
import { useHabitMutations } from './hooks'
import { habitLabel } from './labels'
import type { Habit, HabitInput } from './types'

const ICONS = ['💪', '🏃', '🧘', '📖', '💧', '🌙', '🥗', '🧴', '🚭', '✍️', '🎨', '💃']

const schema = z.object({
  name: z.string().trim().min(1, 'validation.required').max(80),
  icon: z.string().trim().min(1, 'validation.required').max(16),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  frequency: z.enum(['DAILY', 'WEEKLY_TARGET']),
  weeklyTarget: z.string(),
  startDate: z.string().min(1, 'validation.required'),
})
type Values = z.infer<typeof schema>

interface Props {
  /** The habit being edited; absent when creating. */
  habit?: Habit
  /** Name filled in for a new habit. */
  initialName?: string
  today: string
  onClose: () => void
}

export function HabitForm({ habit, initialName = '', today, onClose }: Props) {
  const { t } = useTranslation()
  const { create, update } = useHabitMutations()
  const { register, handleSubmit, setValue, control, formState } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: habit ? habitLabel(t, habit) : initialName,
      icon: habit?.icon ?? '✨',
      color: habit?.color ?? '#7a5c3e',
      frequency: habit?.frequency ?? 'DAILY',
      weeklyTarget: String(habit?.weeklyTarget ?? 3),
      startDate: habit?.startDate ?? today,
    },
  })
  const frequency = useWatch({ control, name: 'frequency' })
  const errors = formState.errors
  const message = (key?: string) => (key ? t(key) : undefined)

  const submit = handleSubmit((v) => {
    const input: HabitInput = {
      ...v,
      weeklyTarget: v.frequency === 'WEEKLY_TARGET' ? Number(v.weeklyTarget) : null,
    }
    if (!habit) {
      create.mutate(input, { onSuccess: onClose })
      return
    }
    const { name, ...rest } = input
    // An unchanged starter name stays out, so the habit keeps following the interface language.
    const patch = name === habitLabel(t, habit) ? rest : input
    update.mutate({ id: habit.id, patch }, { onSuccess: onClose })
  })

  return (
    <Drawer title={t(habit ? 'habits.form.edit' : 'habits.form.new')} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field label={t('habits.form.name')} error={message(errors.name?.message)}>
          {(p) => <Input {...p} {...register('name')} />}
        </Field>
        <div className="space-y-2">
          <Field label={t('habits.form.icon')} error={message(errors.icon?.message)}>
            {(p) => <Input {...p} className="!w-24 text-xl" {...register('icon')} />}
          </Field>
          <div className="flex flex-wrap gap-1">
            {ICONS.map((icon) => (
              <button
                key={icon}
                type="button"
                aria-label={t('habits.form.useIcon', { icon })}
                onClick={() => setValue('icon', icon, { shouldValidate: true })}
                className="rounded-md p-1.5 text-xl hover:bg-sand-100"
              >
                {icon}
              </button>
            ))}
          </div>
        </div>
        <Field label={t('habits.form.color')}>
          {(p) => (
            <input
              type="color"
              className="h-10 w-14 rounded border border-sand-200 bg-white p-1"
              {...p}
              {...register('color')}
            />
          )}
        </Field>
        <Field label={t('habits.form.frequency')}>
          {(p) => (
            <Select {...p} {...register('frequency')}>
              <option value="DAILY">{t('habits.frequency.DAILY')}</option>
              <option value="WEEKLY_TARGET">{t('habits.frequency.WEEKLY_TARGET')}</option>
            </Select>
          )}
        </Field>
        {frequency === 'WEEKLY_TARGET' && (
          <Field label={t('habits.form.weeklyTarget')}>
            {(p) => (
              <Select {...p} {...register('weeklyTarget')}>
                {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        )}
        <Field label={t('habits.form.startDate')} error={message(errors.startDate?.message)}>
          {(p) => <Input type="date" {...p} {...register('startDate')} />}
        </Field>
        <ErrorNote error={create.error ?? update.error} />
        <Button type="submit" disabled={create.isPending || update.isPending}>
          {t('common.save')}
        </Button>
      </form>
    </Drawer>
  )
}
