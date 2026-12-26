import { ArrowLeft, ChevronLeft, ChevronRight, PencilLine } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { Card } from '@/components/ui/Card'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { IconButton } from '@/components/ui/IconButton'
import type { Me } from '@/features/auth/api'
import { useMe } from '@/features/auth/useMe'
import { formatDay } from '@/features/tasks/dates'
import { useDateLocale } from '@/lib/useDateLocale'
import { useToday } from '@/lib/useToday'
import { MonthSummary } from './MonthSummary'
import { ReflectionEditor } from './ReflectionEditor'
import { usePrefetch } from '@/lib/usePrefetch'
import { reflectionOf, useReflection } from './hooks'
import { isMonth, shiftMonth } from './months'

function MonthContent({ me, month, current }: { me: Me; month: string; current: string }) {
  const { t } = useTranslation()
  const locale = useDateLocale()
  const navigate = useNavigate()
  const { data, isPending, error } = useReflection(month)
  usePrefetch(reflectionOf(shiftMonth(month, -1)))
  const go = (by: number) => navigate(`/reflections/${shiftMonth(month, by)}`)

  return (
    <div className="space-y-5">
      <Link
        to="/reflections"
        className="inline-flex items-center gap-1 text-sm text-muted hover:underline"
      >
        <ArrowLeft size={16} aria-hidden /> {t('reflections.all')}
      </Link>
      <div className="flex items-center gap-2">
        <IconButton
          icon={ChevronLeft}
          label={t('reflections.previousMonth')}
          disabled={!isMonth(shiftMonth(month, -1), current)}
          onClick={() => go(-1)}
        />
        <h2 className="font-display text-2xl first-letter:uppercase">
          {formatDay(`${month}-01`, 'LLLL yyyy', locale)}
        </h2>
        <IconButton
          icon={ChevronRight}
          label={t('reflections.nextMonth')}
          disabled={month >= current}
          onClick={() => go(1)}
        />
      </div>
      <ErrorNote error={error} />
      {isPending && <div className="h-64 animate-pulse rounded-xl bg-soft" />}
      {data && (
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <Card title={t('reflections.yourWords')} icon={PencilLine}>
            <ReflectionEditor key={month} month={month} initial={data.text} />
          </Card>
          <MonthSummary summary={data.summary} enabledModules={me.enabledModules} />
        </div>
      )}
    </div>
  )
}

export default function ReflectionPage() {
  const { month = '' } = useParams()
  const { data: me } = useMe()
  return me ? <CheckedMonth me={me} month={month} /> : null
}

/** An address with a wrong or future month leads back to the list. */
function CheckedMonth({ me, month }: { me: Me; month: string }) {
  const current = useToday(me.timeZone).slice(0, 7)
  return isMonth(month, current) ? (
    <MonthContent me={me} month={month} current={current} />
  ) : (
    <Navigate to="/reflections" replace />
  )
}
