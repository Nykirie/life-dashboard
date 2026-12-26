import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { ErrorNote } from '@/components/ui/ErrorNote'
import type { Me } from '@/features/auth/api'
import { useMe } from '@/features/auth/useMe'
import { formatDay } from '@/features/tasks/dates'
import { useDateLocale } from '@/lib/useDateLocale'
import { useToday } from '@/lib/useToday'
import { TEXT_FIELDS } from './api'
import { useReflections } from './hooks'
import { monthToReflectOn } from './months'

/** This month, the written ones, and the one that has just ended while it is time to look back on it. */
function ReflectionsContent({ me }: { me: Me }) {
  const { t } = useTranslation()
  const locale = useDateLocale()
  const today = useToday(me.timeZone)
  const current = today.slice(0, 7)
  const { data, isPending, error } = useReflections()
  const previews = new Map(data?.map((r) => [r.month, r.preview]))
  const months = [...new Set([current, monthToReflectOn(today) ?? current, ...previews.keys()])]
    .toSorted()
    .toReversed()

  return (
    <div className="space-y-4">
      <p>{t('reflections.intro')}</p>
      <ErrorNote error={error} />
      {isPending && <p>{t('common.loading')}</p>}
      {data && (
        <ul className="grid gap-4 md:grid-cols-2">
          {months.map((month) => {
            const preview = previews.get(month)
            return (
              <li key={month} className={preview ? undefined : 'md:col-span-2'}>
                <Link
                  to={`/reflections/${month}`}
                  className={`block h-full rounded-2xl p-5 focus-visible:outline-2 focus-visible:outline-accent ${
                    preview ? 'border border-line bg-white shadow-xs hover:bg-soft' : 'bg-sage-soft'
                  }`}
                >
                  <span className="block text-lg font-medium first-letter:uppercase">
                    {formatDay(`${month}-01`, 'LLLL yyyy', locale)}
                  </span>
                  {preview ? (
                    <span className="mt-1 line-clamp-3 break-words text-sm text-muted">
                      {preview}
                    </span>
                  ) : (
                    <>
                      <span className="mt-3 block space-y-1 text-sm">
                        {TEXT_FIELDS.map((field) => (
                          <span key={field} className="block">
                            {t(`reflections.hints.${field}`)}
                          </span>
                        ))}
                      </span>
                      <span className="mt-4 inline-block rounded-xl bg-accent px-4 py-2 text-sm font-medium text-white">
                        {t('reflections.start')}
                      </span>
                    </>
                  )}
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
