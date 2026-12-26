import { ChevronLeft, ChevronRight, PencilLine, Target } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router-dom'
import { Card } from '@/components/ui/Card'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { IconButton } from '@/components/ui/IconButton'
import type { Me } from '@/features/auth/api'
import { useMe } from '@/features/auth/useMe'
import { isIsoDate, periodLabel, shiftDate, weekStartOf } from '@/features/tasks/dates'
import { useDateLocale } from '@/lib/useDateLocale'
import { useToday } from '@/lib/useToday'
import { ReviewEditor } from './ReviewEditor'
import { UnfinishedTasks } from './UnfinishedTasks'
import { WeekSummary } from './WeekSummary'
import { usePrefetch } from '@/lib/usePrefetch'
import { reviewOf, useReview } from './hooks'
import { weekAhead, weekToReview } from './weeks'

function ReviewContent({ me }: { me: Me }) {
  const { t } = useTranslation()
  const locale = useDateLocale()
  const today = useToday(me.timeZone)
  const [params, setParams] = useSearchParams()
  const current = weekStartOf(today, me.weekStart)
  const requested = params.get('week')
  const week =
    isIsoDate(requested) && requested <= today
      ? weekStartOf(requested, me.weekStart)
      : (weekToReview(today, me.weekStart) ?? current)
  const { data, isPending, error } = useReview(week)
  usePrefetch(reviewOf(shiftDate('week', week, -1)))
  const planner = me.enabledModules.includes('tasks')
  const ahead = weekAhead(week, today, me.weekStart)
  const go = (by: 1 | -1) => setParams({ week: shiftDate('week', week, by) })

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2">
        <IconButton icon={ChevronLeft} label={t('meals.previousWeek')} onClick={() => go(-1)} />
        <h2 className="font-display text-2xl" aria-live="polite">
          {periodLabel('week', week, me.weekStart, locale)}
        </h2>
        <IconButton
          icon={ChevronRight}
          label={t('meals.nextWeek')}
          disabled={week >= current}
          onClick={() => go(1)}
        />
      </div>
      <ErrorNote error={error} />
      {isPending && <div className="h-64 animate-pulse rounded-xl bg-soft" />}
      {data && (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="flex flex-col gap-5">
            {data.previousFocus.trim() && (
              <Card title={t('review.previousFocus')} icon={Target}>
                <p className="whitespace-pre-wrap break-words text-sm">{data.previousFocus}</p>
              </Card>
            )}
            <WeekSummary summary={data.summary} enabledModules={me.enabledModules} />
            {planner && <UnfinishedTasks week={week} ahead={ahead} weekStart={me.weekStart} />}
          </div>
          {/* The text fields grow, so both columns end at the same place. */}
          <Card title={t('reflections.yourWords')} icon={PencilLine} className="flex flex-col">
            <ReviewEditor
              key={week}
              week={week}
              ahead={planner ? ahead : null}
              initial={data.text}
            />
          </Card>
        </div>
      )}
    </div>
  )
}

export default function ReviewPage() {
  const { data: me } = useMe()
  return me ? <ReviewContent me={me} /> : null
}
