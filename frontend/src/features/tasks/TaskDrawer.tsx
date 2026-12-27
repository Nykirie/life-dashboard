import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Drawer } from '@/components/ui/Drawer'
import { Field, Input, Select } from '@/components/ui/Field'
import { errorMessage } from '@/lib/errors'
import { useTaskMutations } from './hooks'
import { categoryLabel } from './labels'
import { HORIZONS, PRIORITIES, STATUSES } from './types'
import type { Category, Horizon, Task, TaskInput } from './types'

const schema = z
  .object({
    title: z.string().trim().min(1, 'validation.required').max(200),
    notes: z.string(),
    horizon: z.enum(HORIZONS),
    date: z.string(),
    time: z.string(),
    categoryId: z.string(),
    status: z.enum(STATUSES),
    priority: z.string(),
    estimated: z.string(),
  })
  .superRefine((v, ctx) => {
    if (v.horizon !== 'NONE' && !v.date) {
      ctx.addIssue({ code: 'custom', path: ['date'], message: 'validation.required' })
    }
    if (
      v.estimated !== '' &&
      !(Number.isInteger(Number(v.estimated)) && Number(v.estimated) >= 0)
    ) {
      ctx.addIssue({ code: 'custom', path: ['estimated'], message: 'validation.nonNegative' })
    }
  })

type FormValues = z.infer<typeof schema>

/** The month input holds `yyyy-MM`; the others hold a full date. Converts between the two. */
function dateForHorizon(value: string, horizon: Horizon): string {
  if (horizon === 'MONTH') return value.slice(0, 7)
  return value.length === 7 ? `${value}-01` : value
}

function toFormValues(source: Partial<TaskInput>): FormValues {
  const horizon = source.horizon ?? 'DAY'
  return {
    title: source.title ?? '',
    notes: source.notes ?? '',
    horizon,
    date: dateForHorizon(source.plannedDate ?? '', horizon),
    time: source.startTime?.slice(0, 5) ?? '',
    categoryId: source.categoryId ?? '',
    status: source.status ?? 'TODO',
    priority: source.priority ?? '',
    estimated: source.estimatedMinutes?.toString() ?? '',
  }
}

function toInput(v: FormValues): TaskInput {
  return {
    title: v.title.trim(),
    notes: v.notes.trim() || null,
    horizon: v.horizon,
    plannedDate: v.horizon === 'NONE' ? null : v.horizon === 'MONTH' ? `${v.date}-01` : v.date,
    startTime: v.horizon === 'DAY' && v.time ? v.time : null,
    status: v.status,
    priority: (v.priority || null) as TaskInput['priority'],
    estimatedMinutes: v.estimated === '' ? null : Number(v.estimated),
    categoryId: v.categoryId || null,
  }
}

interface TaskDrawerProps {
  /** The task being edited; absent when creating. */
  task?: Task
  /** Starting values for a new task, or overrides when scheduling an inbox task. */
  defaults?: Partial<TaskInput>
  categories: Category[]
  onClose: () => void
}

export function TaskDrawer({ task, defaults, categories, onClose }: TaskDrawerProps) {
  const { t } = useTranslation()
  const mutations = useTaskMutations()
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const { register, handleSubmit, control, setValue, getValues, formState } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: toFormValues({ ...task, ...defaults }),
  })
  const horizon = useWatch({ control, name: 'horizon' })
  const fieldError = (name: keyof FormValues) => {
    const message = formState.errors[name]?.message
    return message ? t(message) : undefined
  }

  const save = task ? mutations.update : mutations.create
  const saveError = save.isError ? errorMessage(t, save.error) : null
  const otherError = [mutations.remove, mutations.duplicate].find((m) => m.isError)

  const submit = handleSubmit((values) => {
    const input = toInput(values)
    if (task) mutations.update.mutate({ id: task.id, patch: input }, { onSuccess: onClose })
    else mutations.create.mutate(input, { onSuccess: onClose })
  })

  const horizonRegister = register('horizon', {
    // Keep the date valid for the new input type (month vs. day) when the horizon changes.
    onChange: (e) => setValue('date', dateForHorizon(getValues('date'), e.target.value as Horizon)),
  })

  return (
    <Drawer title={task ? t('tasks.form.editTask') : t('tasks.form.newTask')} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field label={t('tasks.form.title')} error={fieldError('title')}>
          {(p) => <Input autoFocus {...p} {...register('title')} />}
        </Field>
        <Field label={t('tasks.form.notes')}>
          {(p) => (
            <textarea
              rows={3}
              className="w-full rounded-xl border border-line bg-white px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-accent"
              {...p}
              {...register('notes')}
            />
          )}
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t('tasks.form.horizon')}>
            {(p) => (
              <Select {...p} {...horizonRegister}>
                {HORIZONS.map((h) => (
                  <option key={h} value={h}>
                    {t(`tasks.horizon.${h}`)}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          {horizon !== 'NONE' && (
            <Field
              label={t(
                horizon === 'WEEK'
                  ? 'tasks.form.dateWeek'
                  : horizon === 'MONTH'
                    ? 'tasks.form.dateMonth'
                    : 'tasks.form.date',
              )}
              error={fieldError('date')}
            >
              {(p) => (
                <Input type={horizon === 'MONTH' ? 'month' : 'date'} {...p} {...register('date')} />
              )}
            </Field>
          )}
        </div>
        {horizon === 'DAY' && (
          <Field label={t('tasks.form.time')}>
            {(p) => <Input type="time" {...p} {...register('time')} />}
          </Field>
        )}
        <div className="grid grid-cols-2 gap-3">
          <Field label={t('tasks.form.category')}>
            {(p) => (
              <Select {...p} {...register('categoryId')}>
                <option value="">{t('tasks.form.noCategory')}</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {categoryLabel(t, c)}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label={t('tasks.form.status')}>
            {(p) => (
              <Select {...p} {...register('status')}>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {t(`tasks.status.${s}`)}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label={t('tasks.form.priority')}>
            {(p) => (
              <Select {...p} {...register('priority')}>
                <option value="">{t('tasks.form.noPriority')}</option>
                {PRIORITIES.map((pr) => (
                  <option key={pr} value={pr}>
                    {t(`tasks.priority.${pr}`)}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label={t('tasks.form.estimated')} error={fieldError('estimated')}>
            {(p) => (
              <Input type="number" min={0} inputMode="numeric" {...p} {...register('estimated')} />
            )}
          </Field>
        </div>

        {(saveError || otherError) && (
          <p role="alert" className="text-sm text-red-700">
            {saveError ?? errorMessage(t, otherError?.error)}
          </p>
        )}

        <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={save.isPending}>
            {t('save.task')}
          </Button>
          <Button type="button" variant="secondary" onClick={onClose}>
            {t('common.cancel')}
          </Button>
          {task && (
            <>
              <Button
                type="button"
                variant="secondary"
                disabled={mutations.duplicate.isPending}
                onClick={() => mutations.duplicate.mutate(task.id, { onSuccess: onClose })}
              >
                {t('tasks.form.duplicate')}
              </Button>
              {/* On the other end, away from Save. */}
              <Button
                type="button"
                variant="danger"
                className="ml-auto"
                onClick={() => setConfirmingDelete(true)}
              >
                {t('tasks.form.delete')}
              </Button>
            </>
          )}
        </div>
      </form>

      {task && confirmingDelete && (
        <ConfirmDialog
          title={t('tasks.form.deleteTitle')}
          message={t('tasks.form.deleteBody', { title: task.title })}
          confirmLabel={t('tasks.form.delete')}
          busy={mutations.remove.isPending}
          onCancel={() => setConfirmingDelete(false)}
          onConfirm={() =>
            mutations.remove.mutate(task.id, {
              onSuccess: onClose,
              onSettled: () => setConfirmingDelete(false),
            })
          }
        />
      )}
    </Drawer>
  )
}
