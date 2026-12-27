import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { Chip } from '@/components/ui/Chip'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { IconButton } from '@/components/ui/IconButton'
import { StretchForm } from './StretchForm'
import { AREAS } from './api'
import type { Area, Stretch } from './api'
import { useStretchMutations, useStretches } from './hooks'

/** The user's own stretches, to filter by part of the body, add, change and delete. */
export function SavedStretches() {
  const { t } = useTranslation()
  const { data: stretches = [], isPending, error } = useStretches()
  const { remove } = useStretchMutations()
  const [area, setArea] = useState<Area | null>(null)
  const [form, setForm] = useState<{ stretch?: Stretch } | null>(null)
  const [deleting, setDeleting] = useState<Stretch | null>(null)

  const used = AREAS.filter((a) => stretches.some((s) => s.areas.includes(a)))
  const filter = area && used.includes(area) ? area : null
  const visible = stretches.filter((s) => !filter || s.areas.includes(filter))

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label={t('stretching.areas')} className="flex flex-wrap gap-2">
          {used.map((a) => (
            <Chip key={a} on={filter === a} onClick={() => setArea(filter === a ? null : a)}>
              {t(`stretching.area.${a}`)}
            </Chip>
          ))}
        </div>
        <Button className="inline-flex items-center gap-1.5" onClick={() => setForm({})}>
          <Plus size={16} aria-hidden /> {t('stretching.new')}
        </Button>
      </div>

      <ErrorNote error={error ?? remove.error} />
      {isPending && <p>{t('common.loading')}</p>}
      {!isPending && !error && stretches.length === 0 && (
        <p className="rounded-xl border border-dashed border-line p-6 text-center text-sm">
          {t('stretching.empty')}
        </p>
      )}
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {visible.map((stretch) => (
          <li
            key={stretch.id}
            className="flex flex-col gap-2 rounded-2xl border border-line bg-white p-4 text-sm"
          >
            <div className="flex items-start gap-1">
              <h3 className="min-w-0 flex-1 break-words font-medium text-lg leading-snug">
                {stretch.name}
              </h3>
              <IconButton
                icon={Pencil}
                label={t('fitness.editNamed', { name: stretch.name })}
                onClick={() => setForm({ stretch })}
              />
              <IconButton
                icon={Trash2}
                label={t('fitness.deleteNamed', { name: stretch.name })}
                onClick={() => setDeleting(stretch)}
              />
            </div>
            {stretch.description && (
              <p className="whitespace-pre-wrap break-words">{stretch.description}</p>
            )}
            {stretch.benefits && <p className="break-words text-muted">{stretch.benefits}</p>}
            <ul className="mt-auto flex flex-wrap gap-1.5 pt-1">
              {stretch.areas.map((a) => (
                <li key={a} className="rounded-full bg-soft px-2.5 py-0.5 text-xs">
                  {t(`stretching.area.${a}`)}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>

      {form && <StretchForm stretch={form.stretch} onClose={() => setForm(null)} />}
      {deleting && (
        <ConfirmDialog
          title={t('fitness.deleteTitle')}
          message={t('stretching.deleteBody', { name: deleting.name })}
          confirmLabel={t('common.delete')}
          busy={remove.isPending}
          onCancel={() => setDeleting(null)}
          onConfirm={() => remove.mutate(deleting.id, { onSettled: () => setDeleting(null) })}
        />
      )}
    </div>
  )
}
