import { useDeferredValue, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { Input } from '@/components/ui/Field'
import { Sprig } from '@/components/ui/Sprig'
import { useMe } from '@/features/auth/useMe'
import { formatDay, todayIn } from '@/features/tasks/dates'
import { useDateLocale } from '@/lib/useDateLocale'
import { RememberCard } from './RememberCard'
import { ThoughtEditor } from './ThoughtEditor'
import { ThoughtNote } from './ThoughtNote'
import type { Thought } from './api'
import { useThoughtMutations, useThoughts } from './hooks'

/** The thoughts month by month, in the order they come. */
function byMonth(thoughts: Thought[]) {
  const months = new Map<string, Thought[]>()
  for (const thought of thoughts) {
    const month = thought.date.slice(0, 7)
    months.set(month, [...(months.get(month) ?? []), thought])
  }
  return [...months]
}

/** A wall of notes: one thought to remember on top, then every note with a tile for its month. */
export default function ThoughtsPage() {
  const { t } = useTranslation()
  const locale = useDateLocale()
  const { data: me } = useMe()
  const today = me && todayIn(me.timeZone)
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(0)
  const [deleting, setDeleting] = useState<string | null>(null)
  const { data, isPending, error } = useThoughts(useDeferredValue(query), page)
  const { data: all } = useThoughts('', 0)
  const { remove } = useThoughtMutations()
  const pages = data ? Math.ceil(data.totalElements / data.size) : 0
  const canWrite = today && !query && page === 0 && data && data.content[0]?.date !== today

  return (
    <div className="space-y-5">
      {all && all.totalElements > 1 && (
        <RememberCard total={all.totalElements} pageSize={all.size} />
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-lg font-medium">
          {all && t('thoughts.count', { count: all.totalElements })}
        </p>
        <div className="w-full sm:w-72">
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
        </div>
      </div>
      <ErrorNote error={error ?? remove.error} />
      {isPending && <p>{t('common.loading')}</p>}
      {data?.content.length === 0 && (
        <p className="rounded-xl border border-dashed border-line p-6 text-center text-sm">
          {t(query ? 'thoughts.noResults' : 'thoughts.empty')}
        </p>
      )}
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {canWrite && (
          <li className="flex min-h-44 flex-col rounded-2xl border border-line bg-white p-4">
            <p className="mb-2 font-medium">{t('thoughts.writeToday')}</p>
            <ThoughtEditor date={today} initial="" />
          </li>
        )}
        {byMonth(data?.content ?? []).map(([month, thoughts]) => [
          <li
            key={month}
            className="flex min-h-44 flex-col justify-between rounded-2xl bg-sage-dark p-4 text-white"
          >
            <h2>
              <span className="block font-display text-2xl first-letter:uppercase">
                {formatDay(`${month}-01`, 'LLLL', locale)}
              </span>
              <span className="text-sm">{month.slice(0, 4)}</span>
            </h2>
            <Sprig className="h-10 self-end text-white/60" />
          </li>,
          ...thoughts.map((thought) => (
            <ThoughtNote
              key={thought.date}
              thought={thought}
              onDelete={() => setDeleting(thought.date)}
            />
          )),
        ])}
      </ul>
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
