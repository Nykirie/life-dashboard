import { Trash2 } from 'lucide-react'
import { useDeferredValue, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { Input } from '@/components/ui/Field'
import { formatDay } from '@/features/tasks/dates'
import { useDateLocale } from '@/lib/useDateLocale'
import { ThoughtEditor } from './ThoughtEditor'
import { useThoughtMutations, useThoughts } from './hooks'

export default function ThoughtsPage() {
  const { t } = useTranslation()
  const locale = useDateLocale()
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(0)
  const [editing, setEditing] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<string | null>(null)
  const { data, isPending, error } = useThoughts(useDeferredValue(query), page)
  const { remove } = useThoughtMutations()
  const pages = data ? Math.ceil(data.totalElements / data.size) : 0

  return (
    <div className="max-w-2xl space-y-4">
      <Input
        type="search"
        aria-label={t('thoughts.search')}
        placeholder={t('thoughts.search')}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value)
          setPage(0)
        }}
      />
      <ErrorNote error={error ?? remove.error} />
      {isPending ? (
        <p>{t('common.loading')}</p>
      ) : data?.content.length === 0 ? (
        <p className="rounded-xl border border-dashed border-sand-200 p-6 text-center text-sm">
          {t(query ? 'thoughts.noResults' : 'thoughts.empty')}
        </p>
      ) : (
        <ul className="space-y-3">
          {data?.content.map((thought) => {
            const label = formatDay(thought.date, 'd MMMM yyyy', locale)
            return (
              <li key={thought.date} className="rounded-2xl border border-sand-200 bg-white p-4">
                <div className="mb-1 flex items-center justify-between text-xs text-brown-600">
                  <time dateTime={thought.date}>{label}</time>
                  <button
                    type="button"
                    aria-label={t('thoughts.delete', { date: label })}
                    onClick={() => setDeleting(thought.date)}
                    className="rounded p-1 hover:bg-sand-100"
                  >
                    <Trash2 size={15} aria-hidden />
                  </button>
                </div>
                {editing === thought.date ? (
                  <ThoughtEditor
                    date={thought.date}
                    initial={thought.text}
                    onDone={() => setEditing(null)}
                  />
                ) : (
                  <button
                    type="button"
                    title={t('thoughts.edit')}
                    onClick={() => setEditing(thought.date)}
                    className="w-full whitespace-pre-wrap break-words text-left"
                  >
                    {thought.text}
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      )}
      {pages > 1 && (
        <div className="flex items-center justify-between text-sm">
          <Button variant="secondary" disabled={page === 0} onClick={() => setPage(page - 1)}>
            {t('thoughts.newer')}
          </Button>
          <span>{t('thoughts.page', { page: page + 1, pages })}</span>
          <Button
            variant="secondary"
            disabled={page >= pages - 1}
            onClick={() => setPage(page + 1)}
          >
            {t('thoughts.older')}
          </Button>
        </div>
      )}
      {deleting && (
        <ConfirmDialog
          title={t('thoughts.deleteTitle')}
          message={t('thoughts.deleteBody')}
          confirmLabel={t('common.delete')}
          busy={remove.isPending}
          onCancel={() => setDeleting(null)}
          onConfirm={() => remove.mutate(deleting, { onSettled: () => setDeleting(null) })}
        />
      )}
    </div>
  )
}
