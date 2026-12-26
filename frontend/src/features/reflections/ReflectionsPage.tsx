import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { ErrorNote } from '@/components/ui/ErrorNote'
import type { Me } from '@/features/auth/api'
import { useMe } from '@/features/auth/useMe'
import { formatDay } from '@/features/tasks/dates'
import { useDateLocale } from '@/lib/useDateLocale'
import { useToday } from '@/lib/useToday'
import { useReflections } from './hooks'
import { shiftMonth } from './months'

/** The written months, and always this one and the previous one, ready to be written. */
function ReflectionsContent({ me }: { me: Me }) {
  const { t } = useTranslation()
  const locale = useDateLocale()
  const current = useToday(me.timeZone).slice(0, 7)
  const { data, isPending, error } = useReflections()
  const previews = new Map(data?.map((r) => [r.month, r.preview]))
  const months = [...new Set([current, shiftMonth(current, -1), ...previews.keys()])]
    .toSorted()
    .toReversed()

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <p>{t('reflections.intro')}</p>
      <ErrorNote error={error} />
      {isPending && <p>{t('common.loading')}</p>}
      {data && (
        <ul className="space-y-3">
          {months.map((month) => {
            const preview = previews.get(month)
            return (
              <li key={month}>
                <Link
                  to={`/reflections/${month}`}
                  className={`block rounded-xl border border-line p-4 hover:bg-soft focus-visible:outline-2 focus-visible:outline-accent ${
                    preview ? 'bg-white' : 'border-dashed'
                  }`}
                >
                  <span className="block font-semibold tracking-tight text-lg first-letter:uppercase">
                    {formatDay(`${month}-01`, 'LLLL yyyy', locale)}
                  </span>
                  <span className="line-clamp-2 break-words text-sm text-muted">
                    {preview ?? t('reflections.write')}
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

export default function ReflectionsPage() {
  const { data: me } = useMe()
  return me ? <ReflectionsContent me={me} /> : null
}
