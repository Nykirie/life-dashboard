import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowDown, ArrowUp, Pencil, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Field, Input } from '@/components/ui/Field'
import { FINANCE_KEY } from '@/features/finance/hooks'
import { categoriesApi } from '@/features/tasks/api'
import { CATEGORIES_KEY, TASKS_KEY, useCategories } from '@/features/tasks/hooks'
import { categoryLabel } from '@/features/tasks/labels'
import type { Category, CategoryInput, CategoryKind } from '@/features/tasks/types'
import { errorMessage } from '@/lib/errors'

const schema = z.object({
  name: z.string().trim().min(1, 'validation.required').max(60),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  event: z.boolean(),
})
type Values = z.infer<typeof schema>

interface FormProps {
  initial: Values
  submitLabel: string
  /** Only a task category can be an event. */
  canBeEvent: boolean
  pending: boolean
  error: string | null
  onSubmit: (values: Values) => void
  onCancel?: () => void
}

function CategoryForm({
  initial,
  submitLabel,
  canBeEvent,
  pending,
  error,
  onSubmit,
  onCancel,
}: FormProps) {
  const { t } = useTranslation()
  const { register, handleSubmit, reset, formState } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: initial,
  })
  const nameError = formState.errors.name?.message

  return (
    <form
      onSubmit={handleSubmit((v) => {
        onSubmit(v)
        if (!onCancel) reset(initial)
      })}
      className="space-y-3"
      noValidate
    >
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-40 flex-1">
          <Field label={t('categoriesSettings.name')} error={nameError ? t(nameError) : undefined}>
            {(p) => <Input {...p} {...register('name')} />}
          </Field>
        </div>
        <Field label={t('categoriesSettings.color')}>
          {(p) => (
            <input
              type="color"
              className="h-10 w-14 rounded border border-sand-200 bg-white p-1"
              {...p}
              {...register('color')}
            />
          )}
        </Field>
        {canBeEvent && (
          <label className="flex items-center gap-2 pb-2 text-sm">
            <input type="checkbox" className="accent-brown-600" {...register('event')} />
            {t('categoriesSettings.event')}
          </label>
        )}
      </div>
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <Button type="submit" disabled={pending}>
          {submitLabel}
        </Button>
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel}>
            {t('common.cancel')}
          </Button>
        )}
      </div>
    </form>
  )
}

/** Add, rename, recolour, mark as event, reorder and delete the categories of one kind. */
export function CategoriesSettings({ kind = 'TASK' }: { kind?: CategoryKind }) {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const { data: categories = [], isPending } = useCategories(kind)
  const [editing, setEditing] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<Category | null>(null)

  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: CATEGORIES_KEY }),
      queryClient.invalidateQueries({ queryKey: TASKS_KEY }),
      queryClient.invalidateQueries({ queryKey: FINANCE_KEY }),
    ])
  const create = useMutation({
    mutationFn: (input: CategoryInput) => categoriesApi.create(input),
    onSuccess: refresh,
  })
  const update = useMutation({
    mutationFn: ({ id, ...patch }: { id: string } & Values) => categoriesApi.update(id, patch),
    onSuccess: async () => {
      setEditing(null)
      await refresh()
    },
  })
  const remove = useMutation({
    mutationFn: (id: string) => categoriesApi.remove(id),
    onSuccess: async () => {
      setDeleting(null)
      await refresh()
    },
  })
  const reorder = useMutation({
    mutationFn: (ids: string[]) => categoriesApi.reorder(kind, ids),
    onSuccess: refresh,
  })

  const move = (index: number, delta: -1 | 1) => {
    const ids = categories.map((c) => c.id)
    const target = index + delta
    ;[ids[index], ids[target]] = [ids[target], ids[index]]
    reorder.mutate(ids)
  }

  return (
    <section className="max-w-lg space-y-4 rounded-lg border border-sand-200 bg-white p-4">
      <h2 className="text-lg font-semibold">{t(`categoriesSettings.title.${kind}`)}</h2>

      {isPending ? (
        <p>{t('common.loading')}</p>
      ) : categories.length === 0 ? (
        <p className="text-sm">{t('categoriesSettings.empty')}</p>
      ) : (
        <ul className="divide-y divide-sand-100">
          {categories.map((c, index) => (
            <li key={c.id} className="py-2">
              {editing === c.id ? (
                <CategoryForm
                  initial={{ name: categoryLabel(t, c), color: c.color, event: c.event }}
                  submitLabel={t('common.save')}
                  canBeEvent={kind === 'TASK'}
                  pending={update.isPending}
                  error={update.isError ? errorMessage(t, update.error) : null}
                  onSubmit={(v) => update.mutate({ id: c.id, ...v })}
                  onCancel={() => setEditing(null)}
                />
              ) : (
                <div className="flex items-center gap-2 text-sm">
                  <span
                    className="size-4 shrink-0 rounded-full"
                    style={{ backgroundColor: c.color }}
                  />
                  <span className="flex-1">{categoryLabel(t, c)}</span>
                  {c.event && (
                    <span className="rounded bg-sand-100 px-1.5 text-xs">
                      {t('categoriesSettings.eventBadge')}
                    </span>
                  )}
                  <button
                    type="button"
                    disabled={index === 0 || reorder.isPending}
                    onClick={() => move(index, -1)}
                    aria-label={t('categoriesSettings.moveUp', { name: categoryLabel(t, c) })}
                    className="rounded p-1 hover:bg-sand-100 disabled:opacity-30"
                  >
                    <ArrowUp size={16} aria-hidden />
                  </button>
                  <button
                    type="button"
                    disabled={index === categories.length - 1 || reorder.isPending}
                    onClick={() => move(index, 1)}
                    aria-label={t('categoriesSettings.moveDown', { name: categoryLabel(t, c) })}
                    className="rounded p-1 hover:bg-sand-100 disabled:opacity-30"
                  >
                    <ArrowDown size={16} aria-hidden />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      update.reset()
                      setEditing(c.id)
                    }}
                    aria-label={t('categoriesSettings.edit', { name: categoryLabel(t, c) })}
                    className="rounded p-1 hover:bg-sand-100"
                  >
                    <Pencil size={16} aria-hidden />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleting(c)}
                    aria-label={t('categoriesSettings.delete', { name: categoryLabel(t, c) })}
                    className="rounded p-1 text-red-700 hover:bg-sand-100"
                  >
                    <Trash2 size={16} aria-hidden />
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      {reorder.isError && (
        <p role="alert" className="text-sm text-red-700">
          {errorMessage(t, reorder.error)}
        </p>
      )}

      <div className="border-t border-sand-200 pt-4">
        <h3 className="mb-2 text-sm font-semibold">{t('categoriesSettings.add')}</h3>
        <CategoryForm
          initial={{ name: '', color: '#7a5c3e', event: false }}
          submitLabel={t('categoriesSettings.add')}
          canBeEvent={kind === 'TASK'}
          pending={create.isPending}
          error={create.isError ? errorMessage(t, create.error) : null}
          onSubmit={(v) => create.mutate({ kind, ...v })}
        />
      </div>

      {deleting && (
        <ConfirmDialog
          title={t('categoriesSettings.deleteTitle')}
          message={t(
            kind === 'TASK'
              ? 'categoriesSettings.deleteBody'
              : 'categoriesSettings.deleteMoneyBody',
            {
              count: deleting.usageCount,
              name: categoryLabel(t, deleting),
            },
          )}
          confirmLabel={t('common.delete')}
          busy={remove.isPending}
          onCancel={() => setDeleting(null)}
          onConfirm={() => remove.mutate(deleting.id)}
        />
      )}
    </section>
  )
}
