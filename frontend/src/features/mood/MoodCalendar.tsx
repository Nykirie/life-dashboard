import { CalendarHeart, ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Card } from '@/components/ui/Card'
import { IconButton } from '@/components/ui/IconButton'
import type { WeekStart } from '@/features/auth/api'
import { formatDay, monthGrid, periodLabel } from '@/features/tasks/dates'
import { useDateLocale } from '@/lib/useDateLocale'
import { RatingDisc } from './RatingDisc'
import { SCALES } from './api'
import type { MoodDay, Scale } from './api'
import { average, formatAverage } from './average'

interface Props {
  today: string
  /** The day that is being rated; its month is shown. */
  date: string
  weekStart: WeekStart
  /** The rated days of the month. */
  entries: MoodDay[]
  onPick: (date: string) => void
  onMonth: (direction: 1 | -1) => void
}

/** The month as a calendar with a face, or a battery, on every rated day. */
export function MoodCalendar({ today, date, weekStart, entries, onPick, onMonth }: Props) {
  const { t, i18n } = useTranslation()
  const locale = useDateLocale()
  const [scale, setScale] = useState<Scale>('mood')
  const month = date.slice(0, 7)
  const known = new Map(entries.map((e) => [e.date, e[scale]]))
  const weeks = monthGrid(date, weekStart)
  const mean = average(entries, scale)

  return (
    <Card
      title={periodLabel('month', date, weekStart, locale)}
      icon={CalendarHeart}
      className="flex flex-col"
      action={
        <div className="flex">
          <IconButton
            icon={ChevronLeft}
            label={t('mood.previousMonth')}
            disabled={month <= '2000-01'}
            onClick={() => onMonth(-1)}
          />
          <IconButton
            icon={ChevronRight}
            label={t('mood.nextMonth')}
            disabled={month >= today.slice(0, 7)}
            onClick={() => onMonth(1)}
          />
        </div>
      }
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex overflow-hidden rounded-xl border border-line">
          {SCALES.map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={s === scale}
              onClick={() => setScale(s)}
              className={`px-3 py-1 text-sm focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent ${s === scale ? 'bg-accent text-white' : 'hover:bg-soft'}`}
            >
              {t(`mood.${s}.name`)}
            </button>
          ))}
        </div>
        {mean !== null && (
          <span className="text-sm text-muted">
            {t('mood.average', { value: formatAverage(mean, i18n.language) })}
          </span>
        )}
      </div>
      <div className="grid flex-1 grid-cols-7 content-between gap-y-1.5 text-center text-xs">
        {weeks[0].map((day) => (
          <span key={day} aria-hidden className="pb-1 text-muted">
            {formatDay(day, 'EEEEEE', locale)}
          </span>
        ))}
        {weeks.flat().map((day) => {
          if (day.slice(0, 7) !== month) return <span key={day} />
          const rating = known.get(day) ?? null
          const number = (
            <span className={day === today ? 'font-semibold' : 'text-muted'}>
              {formatDay(day, 'd', locale)}
            </span>
          )
          const box = 'flex flex-col items-center gap-0.5 rounded-xl py-1'
          if (day > today)
            return (
              <span key={day} className={box}>
                <RatingDisc scale={scale} rating={null} faint large />
                {number}
              </span>
            )
          const words = rating ? t(`mood.${scale}.${rating}`) : t('mood.notRated')
          const label = `${formatDay(day, 'd MMMM', locale)}, ${t(`mood.${scale}.name`)}: ${words}`
          return (
            <button
              key={day}
              type="button"
              aria-label={label}
              title={label}
              aria-pressed={day === date}
              onClick={() => onPick(day)}
              className={`${box} focus-visible:outline-2 focus-visible:outline-accent ${day === date ? 'bg-sage-soft' : 'hover:bg-soft'}`}
            >
              <RatingDisc scale={scale} rating={rating} large />
              {number}
            </button>
          )
        })}
      </div>
    </Card>
  )
}
