import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Drawer } from '@/components/ui/Drawer'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { Field, Textarea } from '@/components/ui/Field'
import { useTaskMutations } from '@/features/tasks/hooks'

const MAX_TITLE = 200

interface Props {
  /** Kept by the page, so that closing the panel by accident loses nothing. */
  text: string
  onText: (text: string) => void
  onClose: () => void
}

/** Everything on the mind at once, one thing on a line; each line becomes a task without a day. */
export function EmptyHead({ text, onText, onClose }: Props) {
  const { t } = useTranslation()
  const { createMany } = useTaskMutations()
  const [error, setError] = useState<string>()
  const [made, setMade] = useState<number | null>(null)
  const lines = text
    .split('\n')
    .map((x) => x.trim())
    .filter(Boolean)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (lines.length === 0) return setError(t('dashboard.emptyHead.required'))
    if (lines.some((x) => x.length > MAX_TITLE)) {
      return setError(t('dashboard.emptyHead.tooLong', { max: MAX_TITLE }))
    }
    createMany.mutate(
      {
        titles: lines,
        // If one fails, only the lines that are not saved stay for another try.
        onCreated: (done) => onText(lines.slice(done).join('\n')),
      },
      { onSuccess: () => setMade(lines.length) },
    )
  }

  return (
    <Drawer title={t('dashboard.emptyHead.title')} onClose={onClose}>
      {made !== null ? (
        <div className="space-y-4">
          <p role="status" className="text-sm">
            {t('dashboard.emptyHead.made', { count: made })}{' '}
            <Link to="/week" className="underline">
              {t('dashboard.openWeek')}
            </Link>
          </p>
          <div className="flex gap-2">
            <Button autoFocus onClick={onClose}>
              {t('common.close')}
            </Button>
            <Button variant="secondary" onClick={() => setMade(null)}>
              {t('dashboard.emptyHead.again')}
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4" noValidate>
          <Field label={t('dashboard.emptyHead.label')} error={error}>
            {(p) => (
              <Textarea
                {...p}
                autoFocus
                rows={12}
                placeholder={t('dashboard.emptyHead.placeholder')}
                value={text}
                disabled={createMany.isPending}
                onChange={(e) => {
                  onText(e.target.value)
                  setError(undefined)
                }}
              />
            )}
          </Field>
          <p className="text-sm text-muted">{t('dashboard.emptyHead.hint')}</p>
          <ErrorNote error={createMany.error} />
          <div className="flex gap-2">
            <Button type="submit" disabled={createMany.isPending}>
              {lines.length > 0
                ? t('dashboard.emptyHead.make', { count: lines.length })
                : t('dashboard.emptyHead.makeEmpty')}
            </Button>
            <Button type="button" variant="secondary" onClick={onClose}>
              {t('common.cancel')}
            </Button>
          </div>
        </form>
      )}
    </Drawer>
  )
}
