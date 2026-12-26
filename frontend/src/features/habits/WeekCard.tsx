import { Check, TrendingUp } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { heatLevel } from '@/components/charts/heat'
import { Card } from '@/components/ui/Card'
import { ErrorNote } from '@/components/ui/ErrorNote'
import type { WeekStart } from '@/features/auth/api'
import { formatDay, weekDays } from '@/features/tasks/dates'
import { useDateLocale } from '@/lib/useDateLocale'
import { useHabitYear } from './hooks'

interface Props {
  today: string
  weekStart: WeekStart
  /** How many habits there are for every day. */
  dailyHabits: number
}

const DOT = ['bg-heat-0', 'bg-heat-1', 'bg-heat-2', 'bg-heat-3', 'bg-heat-4']

/** How much of the whole week's habits is done, with the days to come, and a dot for every day. */
export function WeekCard({ today, weekStart, dailyHabits }: Props) {
  const { t } = useTranslation()
  const locale = useDateLocale()
  const week = weekDays(today, weekStart)
  // A week can lie in two years.
  const first = useHabitYear(Number(week[0].slice(0, 4)))
  const last = useHabitYear(Number(week[6].slice(0, 4)))
  const known = new Map(
    [...(first.data?.days ?? []), ...(last.data?.days ?? [])].map((d) => [d.date, d]),
  )
  const days = week.map((date) => ({ date, ...(date <= today ? known.get(date) : undefined) }))
  const planned = days.reduce((sum, d) => sum + Math.max(d.planned ?? 0, dailyHabits), 0)
  const done = days.reduce((sum, d) => sum + Math.min(d.done ?? 0, d.planned ?? 0), 0)
  const percent = planned === 0 ? 0 : Math.round((done / planned) * 100)

  return (
    <Card
      title={t('habits.week.title')}
      icon={TrendingUp}
      action={
        <Link to="/habits" className="text-sm text-muted hover:underline">
          {t('habits.week.open')}
        </Link>
      }
    >
      <ErrorNote error={first.error ?? last.error} />
      <p className="font-display text-4xl tabular-nums">
        {percent}
        <span className="text-2xl">%</span>
      </p>
      <p className="text-sm text-muted">{t('habits.week.done', { done, planned })}</p>
      <ol className="mt-4 grid grid-cols-7 text-center text-xs">
        {days.map((day) => {
          const level = heatLevel(day.done ?? 0, day.planned ?? 0)
          return (
            <li key={day.date} className="flex flex-col items-center gap-1.5">
              <span
                className={`flex size-6 items-center justify-center rounded-full text-white ${day.planned ? DOT[level] : 'border border-dashed border-muted/50'}`}
                aria-hidden
              >
                {level === 4 && <Check size={14} strokeWidth={3} />}
              </span>
              <span aria-hidden className={day.date === today ? 'font-semibold' : 'text-muted'}>
                {formatDay(day.date, 'EEEEEE', locale)}
              </span>
              <span className="sr-only">
                {formatDay(day.date, 'EEEE', locale)}:{' '}
                {day.planned === undefined
                  ? '—'
                  : t('habits.year.day', { done: day.done, planned: day.planned })}
              </span>
            </li>
          )
        })}
      </ol>
    </Card>
  )
}
