import { CalendarRange, ChevronLeft, ChevronRight } from 'lucide-react'
import { eachDayOfInterval, format } from 'date-fns'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Heatmap } from '@/components/charts/Heatmap'
import type { HeatDay } from '@/components/charts/Heatmap'
import { heatLevel } from '@/components/charts/heat'
import { Card } from '@/components/ui/Card'
import { ErrorNote } from '@/components/ui/ErrorNote'
import type { WeekStart } from '@/features/auth/api'
import { usePrefetch } from '@/lib/usePrefetch'
import { habitYear, useHabitYear } from './hooks'

interface Props {
  today: string
  weekStart: WeekStart
}

/** The whole year at a glance: one square a day, darker when more habits were done. */
export function YearCard({ today, weekStart }: Props) {
  const { t } = useTranslation()
  const currentYear = Number(today.slice(0, 4))
  const [back, setBack] = useState(0)
  const year = currentYear - back
  const { data, isPending, error } = useHabitYear(year)
  usePrefetch(habitYear(year - 1))

  const days = useMemo<HeatDay[]>(() => {
    const known = new Map((data?.days ?? []).map((d) => [d.date, d]))
    return eachDayOfInterval({ start: new Date(year, 0, 1), end: new Date(year, 11, 31) }).map(
      (d) => {
        const date = format(d, 'yyyy-MM-dd')
        const day = known.get(date)
        return {
          date,
          level: day && day.planned > 0 ? heatLevel(day.done, day.planned) : null,
          detail: day ? t('habits.year.day', { done: day.done, planned: day.planned }) : '—',
        }
      },
    )
  }, [data, year, t])

  const numbers = data && [
    { key: 'totalDone', value: data.totalDone },
    { key: 'activeDays', value: data.activeDays },
    { key: 'perfectDays', value: data.perfectDays },
  ]

  return (
    <Card
      title={t('habits.year.title', { year })}
      icon={CalendarRange}
      action={
        <div className="flex gap-1">
          <button
            type="button"
            aria-label={t('habits.year.previous')}
            onClick={() => setBack(back + 1)}
            className="rounded p-1.5 hover:bg-soft"
          >
            <ChevronLeft size={18} aria-hidden />
          </button>
          <button
            type="button"
            aria-label={t('habits.year.next')}
            disabled={back === 0}
            onClick={() => setBack(back - 1)}
            className="rounded p-1.5 hover:bg-soft disabled:opacity-30"
          >
            <ChevronRight size={18} aria-hidden />
          </button>
        </div>
      }
    >
      {error ? (
        <ErrorNote error={error} />
      ) : isPending ? (
        <div className="h-40 animate-pulse rounded-xl bg-soft" />
      ) : (
        <>
          <dl className="mb-4 flex flex-wrap gap-x-8 gap-y-2">
            {numbers?.map(({ key, value }) => (
              <div key={key} className="flex flex-col-reverse">
                <dt className="text-xs text-muted">{t(`habits.year.${key}`)}</dt>
                <dd className="font-display text-2xl">{value}</dd>
              </div>
            ))}
          </dl>
          <Heatmap
            days={days}
            weekStart={weekStart}
            focusDate={back === 0 ? today : undefined}
            summary={t('habits.year.summary', {
              year,
              active: data.activeDays,
              perfect: data.perfectDays,
            })}
          />
        </>
      )}
    </Card>
  )
}
