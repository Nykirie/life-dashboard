import { CalendarCheck, ChevronLeft, ChevronRight, Pencil, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Card } from '@/components/ui/Card'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { IconButton } from '@/components/ui/IconButton'
import type { WeekStart } from '@/features/auth/api'
import { formatDay, monthGrid, monthStartOf, periodLabel, shiftDate } from '@/features/tasks/dates'
import { useDateLocale } from '@/lib/useDateLocale'
import { KindIcon } from './KindIcon'
import type { Workout } from './api'
import { useNames, useWorkoutsAround } from './hooks'
import { useSetsText } from './useSetsText'
import { useWorkoutText } from './useWorkoutText'

interface Props {
  today: string
  weekStart: WeekStart
  onEdit: (workout: Workout) => void
  onDelete: (workout: Workout) => void
}

/** The days with a workout; a day opens what was done on it, to read, correct or delete. */
export function MonthCard({ today, weekStart, onEdit, onDelete }: Props) {
  const { t } = useTranslation()
  const locale = useDateLocale()
  const { show } = useNames()
  const setsText = useSetsText()
  const workoutText = useWorkoutText()
  const [month, setMonth] = useState(monthStartOf(today))
  const [picked, setPicked] = useState<string | null>(null)
  const { data, error } = useWorkoutsAround(
    month,
    shiftDate('day', shiftDate('month', month, 1), -1),
  )
  const weeks = monthGrid(month, weekStart)
  const inMonth = (day: string) => day.slice(0, 7) === month.slice(0, 7)
  const ofMonth = data?.filter((w) => inMonth(w.date)) ?? []
  const trained = new Set(ofMonth.map((w) => w.date))
  const day = picked ?? ofMonth[0]?.date
  const ofDay = ofMonth.filter((w) => w.date === day)
  const go = (by: 1 | -1) => {
    setMonth(shiftDate('month', month, by))
    setPicked(null)
  }

  return (
    <Card
      title={t('fitness.month', { month: periodLabel('month', month, weekStart, locale) })}
      icon={CalendarCheck}
      className="flex-1"
      action={
        <div className="flex">
          <IconButton
            icon={ChevronLeft}
            label={t('mood.previousMonth')}
            disabled={month <= '2000-01-01'}
            onClick={() => go(-1)}
          />
          <IconButton
            icon={ChevronRight}
            label={t('mood.nextMonth')}
            disabled={month >= monthStartOf(today)}
            onClick={() => go(1)}
          />
        </div>
      }
    >
      <ErrorNote error={error} />
      <div className="grid grid-cols-7 gap-1 text-center text-sm">
        {weeks[0].map((d) => (
          <span key={d} aria-hidden className="text-xs text-muted">
            {formatDay(d, 'EEEEEE', locale)}
          </span>
        ))}
        {weeks.flat().map((d) => {
          if (!inMonth(d)) return <span key={d} />
          const date = formatDay(d, 'd MMMM', locale)
          const tone = trained.has(d) ? 'bg-sage-soft font-medium' : 'text-muted'
          return (
            <button
              key={d}
              type="button"
              aria-pressed={d === day}
              aria-label={trained.has(d) ? t('fitness.trainedOn', { day: date }) : date}
              disabled={d > today}
              onClick={() => setPicked(d)}
              className={`rounded-lg py-1.5 tabular-nums focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-40 ${d === day ? 'bg-accent font-medium text-white' : `${tone} enabled:hover:bg-soft`}`}
            >
              {Number(d.slice(8))}
            </button>
          )
        })}
      </div>
      {data && ofDay.length === 0 && (
        <p className="mt-3 border-t border-line pt-3 text-sm">
          {day
            ? t('fitness.noneOn', { day: formatDay(day, 'd MMMM', locale) })
            : t('fitness.noneInMonth')}
        </p>
      )}
      {ofDay.length > 0 && (
        <ul className="mt-3 divide-y divide-line border-t border-line text-sm">
          {ofDay.map((workout) => {
            const name = `${show(workout.title)}, ${formatDay(workout.date, 'd MMM', locale)}`
            const more = workout.exercises.length > 0 || workout.notes
            const title = (
              <>
                <span className="mr-1.5 inline-block align-[-2px]">
                  <KindIcon kind={workout.kind} />
                </span>
                {workoutText(workout)}
              </>
            )
            return (
              <li key={workout.id} className="flex items-start gap-1 py-2">
                {more ? (
                  <details className="min-w-0 flex-1 py-0.5">
                    <summary className="cursor-pointer break-words">{title}</summary>
                    <ul className="mt-2 space-y-1">
                      {workout.exercises.map((e, i) => (
                        <li key={i} className="flex justify-between gap-3">
                          <span className="min-w-0 break-words">{show(e.name)}</span>
                          <span className="shrink-0 tabular-nums text-muted">{setsText(e)}</span>
                        </li>
                      ))}
                    </ul>
                    {workout.notes && (
                      <p className="mt-2 whitespace-pre-wrap break-words">{workout.notes}</p>
                    )}
                  </details>
                ) : (
                  <p className="min-w-0 flex-1 break-words py-0.5">{title}</p>
                )}
                <IconButton
                  icon={Pencil}
                  label={t('fitness.editNamed', { name })}
                  onClick={() => onEdit(workout)}
                />
                <IconButton
                  icon={Trash2}
                  label={t('fitness.deleteNamed', { name })}
                  onClick={() => onDelete(workout)}
                />
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )
}
