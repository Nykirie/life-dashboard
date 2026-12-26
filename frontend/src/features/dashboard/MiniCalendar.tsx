import { CalendarDays } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Card } from '@/components/ui/Card'
import type { WeekStart } from '@/features/auth/api'
import { formatDay, monthGrid } from '@/features/tasks/dates'
import { useDateLocale } from '@/lib/useDateLocale'
import type { Dashboard } from './types'

interface Props {
  today: string
  weekStart: WeekStart
  dots: Dashboard['monthDots']
}

export function MiniCalendar({ today, weekStart, dots }: Props) {
  const { t } = useTranslation()
  const locale = useDateLocale()
  const grid = monthGrid(today, weekStart)
  const colors = new Map(dots.map((d) => [d.date, d.categoryColors]))
  const month = today.slice(0, 7)

  return (
    <Card
      title={formatDay(today, 'LLLL yyyy', locale)}
      icon={CalendarDays}
      action={
        <Link to="/tasks?view=month" className="text-sm text-muted hover:underline">
          {t('dashboard.openMonth')}
        </Link>
      }
    >
      <div className="grid grid-cols-7 gap-y-1 text-center text-sm">
        {grid[0].map((day) => (
          <span key={day} className="pb-1 text-xs text-muted" aria-hidden>
            {formatDay(day, 'EEEEEE', locale)}
          </span>
        ))}
        {grid.flat().map((day) =>
          day.startsWith(month) ? (
            <Link
              key={day}
              to={`/tasks?view=day&date=${day}`}
              aria-label={formatDay(day, 'd MMMM', locale)}
              aria-current={day === today ? 'date' : undefined}
              className="group flex flex-col items-center gap-0.5"
            >
              <span
                className={`flex size-7 items-center justify-center rounded-full tabular-nums ${day === today ? 'bg-accent text-white' : 'group-hover:bg-soft'}`}
              >
                {Number(day.slice(8))}
              </span>
              <span className="flex h-1.5 gap-0.5" aria-hidden>
                {(colors.get(day) ?? []).slice(0, 3).map((color) => (
                  <span
                    key={color}
                    className="size-1.5 rounded-full"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </span>
            </Link>
          ) : (
            <span key={day} />
          ),
        )}
      </div>
      <p className="mt-3 text-xs text-muted">{t('dashboard.calendarHint')}</p>
    </Card>
  )
}
