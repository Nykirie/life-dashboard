import { getDay, parseISO } from 'date-fns'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { WeekStart } from '@/features/auth/api'
import { formatDay } from '@/features/tasks/dates'
import { useDateLocale } from '@/lib/useDateLocale'
import type { HeatLevel } from './heat'

export interface HeatDay {
  date: string
  /** null = nothing to show yet (a future day). */
  level: HeatLevel | null
  /** What the day's cell says, without the date. */
  detail: string
}

const LEVEL_CLASS = ['bg-heat-0', 'bg-heat-1', 'bg-heat-2', 'bg-heat-3', 'bg-heat-4']

interface HeatmapProps {
  /** Consecutive days, oldest first. */
  days: HeatDay[]
  weekStart: WeekStart
  /** Text alternative for the whole chart. */
  summary: string
  /** Scrolled into view on narrow screens. */
  focusDate?: string
  /** Off when a day is only done or not done. */
  scale?: boolean
  /** What the lightest and the darkest colour mean, when it is not "less" and "more". */
  scaleLabels?: [string, string]
}

/** Weeks as columns and weekdays as rows. Pointing at or tapping a day spells it out below. */
export function Heatmap({
  days,
  weekStart,
  summary,
  focusDate,
  scale = true,
  scaleLabels,
}: HeatmapProps) {
  const { t } = useTranslation()
  const locale = useDateLocale()
  const scroller = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState<HeatDay | null>(null)

  const firstWeekday = days.length === 0 ? 0 : getDay(parseISO(days[0].date))
  const offset = weekStart === 'SUNDAY' ? firstWeekday : (firstWeekday + 6) % 7
  const columnOf = (index: number) => Math.floor((index + offset) / 7) + 1
  const weeks = columnOf(days.length - 1)
  const focusColumn = focusDate ? columnOf(days.findIndex((d) => d.date === focusDate)) : weeks

  useEffect(() => {
    const el = scroller.current
    if (el) el.scrollLeft = (focusColumn / weeks) * el.scrollWidth - el.clientWidth * 0.75
  }, [focusColumn, weeks])

  const columns = { gridTemplateColumns: `repeat(${weeks}, minmax(11px, 1fr))` }
  return (
    <div>
      <div ref={scroller} className="overflow-x-auto pb-1">
        <div role="img" aria-label={summary} onMouseLeave={() => setActive(null)}>
          <div className="grid gap-[3px] text-xs text-brown-600" style={columns} aria-hidden>
            {days.map((day, index) =>
              day.date.endsWith('-01') && columnOf(index) <= weeks - 2 ? (
                <span
                  key={day.date}
                  className="row-start-1 whitespace-nowrap"
                  style={{ gridColumn: `${columnOf(index)} / span 3` }}
                >
                  {formatDay(day.date, 'LLL', locale)}
                </span>
              ) : null,
            )}
          </div>
          <div className="mt-1 grid grid-flow-col grid-rows-7 gap-[3px]" style={columns}>
            {days.map((day, index) => (
              <span
                key={day.date}
                data-date={day.date}
                data-level={day.level ?? 'none'}
                onMouseEnter={() => setActive(day)}
                onClick={() => setActive(day)}
                className={`aspect-square rounded-[3px] ${day.level === null ? 'border border-sand-200' : LEVEL_CLASS[day.level]} ${
                  day.date === focusDate ? 'ring-1 ring-brown-800' : ''
                } ${active?.date === day.date ? 'outline-2 outline-brown-800' : ''}`}
                style={index === 0 ? { gridRowStart: offset + 1 } : undefined}
              />
            ))}
          </div>
        </div>
      </div>
      <div className="mt-2 flex min-h-5 items-center justify-between gap-3 text-xs text-brown-600">
        <span>
          {active ? `${formatDay(active.date, 'd MMMM yyyy', locale)}: ${active.detail}` : ''}
        </span>
        {scale && (
          <span className="flex shrink-0 items-center gap-1" aria-hidden>
            {scaleLabels?.[0] ?? t('charts.less')}
            {LEVEL_CLASS.map((c) => (
              <span key={c} className={`size-2.5 rounded-[3px] ${c}`} />
            ))}
            {scaleLabels?.[1] ?? t('charts.more')}
          </span>
        )}
      </div>
    </div>
  )
}
