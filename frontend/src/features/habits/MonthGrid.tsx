import { Flame } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { formatDay } from '@/features/tasks/dates'
import { useDateLocale } from '@/lib/useDateLocale'
import { useToggleHabit } from './hooks'
import { habitLabel } from './labels'
import type { Habit, HabitMonthRow } from './types'

interface Props {
  rows: HabitMonthRow[]
  days: string[]
  today: string
  readOnly?: boolean
}

const isActiveOn = (habit: Habit, day: string) =>
  day >= habit.startDate && (habit.archivedAt === null || day <= habit.archivedAt)

/** Habits as rows and days as columns; any past day can be corrected with a click (BR-HAB-2). */
export function MonthGrid({ rows, days, today, readOnly }: Props) {
  const { t } = useTranslation()
  const locale = useDateLocale()
  const toggle = useToggleHabit()
  const scroller = useRef<HTMLDivElement>(null)
  const todayCell = useRef<HTMLTableCellElement>(null)

  // On a narrow screen the month does not fit: start where today is, not at the 1st.
  useEffect(() => {
    if (scroller.current && todayCell.current)
      scroller.current.scrollLeft =
        todayCell.current.offsetLeft - scroller.current.clientWidth * 0.7
  }, [today])

  return (
    <div className="space-y-2">
      <div ref={scroller} className="relative overflow-x-auto pb-2">
        <table className="w-full text-sm">
          <thead className="text-xs text-muted">
            <tr>
              <th scope="col" className="sticky left-0 z-10 bg-white pr-3 text-left font-medium">
                {t('habits.habit')}
              </th>
              {days.map((day) => (
                <th
                  key={day}
                  ref={day === today ? todayCell : undefined}
                  scope="col"
                  className={`min-w-5 text-center font-normal tabular-nums ${day === today ? 'font-bold text-ink' : ''}`}
                >
                  {Number(day.slice(8))}
                </th>
              ))}
              <th scope="col" className="whitespace-nowrap px-2 font-medium">
                {t('habits.streakShort')}
              </th>
              <th scope="col" className="whitespace-nowrap px-2 font-medium">
                {t('habits.bestShort')}
              </th>
              <th scope="col" className="px-2 font-medium">
                %
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ habit, doneDates, currentStreak, longestStreak, monthRate }) => {
              const name = habitLabel(t, habit)
              const done = new Set(doneDates)
              return (
                <tr key={habit.id}>
                  <th
                    scope="row"
                    className="sticky left-0 z-10 max-w-28 truncate bg-white py-1.5 pr-3 text-left font-normal sm:max-w-52"
                  >
                    <Link to={`/habits/${habit.id}`} className="hover:underline">
                      <span aria-hidden>{habit.icon}&ensp;</span>
                      {name}
                    </Link>
                  </th>
                  {days.map((day) => {
                    const checked = done.has(day)
                    const active = isActiveOn(habit, day)
                    const locked = readOnly || !active || day > today || habit.archivedAt !== null
                    return (
                      <td key={day} className="px-px">
                        <button
                          type="button"
                          aria-pressed={checked}
                          disabled={locked}
                          aria-label={`${name}, ${formatDay(day, 'd MMMM', locale)}`}
                          onClick={() => toggle.mutate({ id: habit.id, date: day, done: !checked })}
                          className="group/day flex w-full justify-center rounded py-1 focus-visible:outline-2 focus-visible:outline-accent"
                        >
                          {/* Nothing is drawn for days before the habit began. */}
                          <span
                            className={`size-4.5 rounded-full border ${
                              checked || !active
                                ? 'border-transparent'
                                : day > today
                                  ? 'border-dashed border-muted/40'
                                  : `border-muted/70 ${readOnly ? '' : 'group-hover/day:bg-soft'}`
                            }`}
                            style={checked ? { backgroundColor: habit.color } : undefined}
                          />
                        </button>
                      </td>
                    )
                  })}
                  <td className="px-2 text-center tabular-nums">
                    <span className="inline-flex items-center gap-0.5">
                      {currentStreak > 0 && <Flame size={13} aria-hidden />}
                      {currentStreak}
                    </span>
                  </td>
                  <td className="px-2 text-center tabular-nums">{longestStreak}</td>
                  <td className="px-2 text-center tabular-nums">
                    {monthRate === null ? '—' : monthRate}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <ErrorNote error={toggle.error} />
    </div>
  )
}
