import { useTranslation } from 'react-i18next'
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

const RADIUS = 11
const LENGTH = 2 * Math.PI * RADIUS

/** A small ring that closes with the habits of one day. Dashed while nothing is planned. */
function DayRing({ part }: { part: number | null }) {
  return (
    <svg viewBox="0 0 28 28" className="size-7 -rotate-90" fill="none" strokeWidth="4" aria-hidden>
      <circle
        cx="14"
        cy="14"
        r={RADIUS}
        className={part === null ? 'stroke-muted/50' : 'stroke-line'}
        strokeWidth={part === null ? 1 : undefined}
        strokeDasharray={part === null ? 3 : undefined}
      />
      {part !== null && part > 0 && (
        <circle
          cx="14"
          cy="14"
          r={RADIUS}
          className="stroke-heat-3"
          strokeDasharray={LENGTH}
          strokeDashoffset={LENGTH * (1 - Math.min(1, part))}
        />
      )}
    </svg>
  )
}

/** How much of the whole week's habits is done, with the days to come, and a ring for every day. */
export function WeekStrip({ today, weekStart, dailyHabits }: Props) {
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

  return (
    <section
      aria-label={t('habits.week.title')}
      className="flex flex-wrap items-center gap-x-5 gap-y-2"
    >
      <p className="text-sm">
        <span className="block font-medium">{t('habits.week.title')}</span>
        <span className="text-muted">{t('habits.week.done', { done, planned })}</span>
      </p>
      <ol className="flex gap-3 text-center text-xs">
        {days.map((day) => (
          <li key={day.date} className="flex flex-col items-center gap-0.5">
            <DayRing part={day.planned ? (day.done ?? 0) / day.planned : null} />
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
        ))}
      </ol>
    </section>
  )
}
