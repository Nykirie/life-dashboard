import { CalendarRange, ChevronLeft, ChevronRight, Zap } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Card } from '@/components/ui/Card'
import { IconButton } from '@/components/ui/IconButton'
import { formatDay } from '@/features/tasks/dates'
import { useDateLocale } from '@/lib/useDateLocale'
import { RatingDisc } from './RatingDisc'
import type { MoodDay, Rating } from './api'
import { average, formatAverage } from './average'

interface Props {
  today: string
  date: string
  /** The rated days of the year. */
  entries: MoodDay[]
  /** Gets the first day of the month. */
  onMonth: (month: string) => void
  onYear: (year: number) => void
}

/** Twelve months, each with the face of its average mood. */
export function MoodYear({ today, date, entries, onMonth, onYear }: Props) {
  const { t, i18n } = useTranslation()
  const locale = useDateLocale()
  const year = Number(date.slice(0, 4))
  const number = (value: number | null) => formatAverage(value, i18n.language)

  return (
    <Card
      title={t('mood.yearTitle', { year })}
      icon={CalendarRange}
      action={
        <div className="flex">
          <IconButton
            icon={ChevronLeft}
            label={t('habits.year.previous')}
            disabled={year <= 2000}
            onClick={() => onYear(year - 1)}
          />
          <IconButton
            icon={ChevronRight}
            label={t('habits.year.next')}
            disabled={year >= Number(today.slice(0, 4))}
            onClick={() => onYear(year + 1)}
          />
        </div>
      }
    >
      <p className="mb-3 text-sm text-muted">
        {t('mood.yearSummary', {
          days: entries.length,
          mood: number(average(entries, 'mood')),
          energy: number(average(entries, 'energy')),
        })}
      </p>
      <ol className="grid grid-cols-4 gap-1 sm:grid-cols-6 xl:grid-cols-12">
        {Array.from({ length: 12 }, (_, i) => {
          const month = `${year}-${String(i + 1).padStart(2, '0')}`
          const rated = entries.filter((e) => e.date.startsWith(month))
          const mood = average(rated, 'mood')
          const energy = average(rated, 'energy')
          return (
            <li key={month}>
              <button
                type="button"
                disabled={month > today.slice(0, 7)}
                aria-label={t('mood.monthOf', {
                  month: formatDay(`${month}-01`, 'LLLL', locale),
                  mood: number(mood),
                  energy: number(energy),
                })}
                aria-pressed={date.startsWith(month)}
                onClick={() => onMonth(`${month}-01`)}
                className={`flex h-full w-full flex-col items-center gap-1 rounded-xl py-2 text-xs focus-visible:outline-2 focus-visible:outline-accent ${date.startsWith(month) ? 'bg-sage-soft' : 'enabled:hover:bg-soft'}`}
              >
                <span className="text-muted first-letter:uppercase">
                  {formatDay(`${month}-01`, 'LLL', locale)}
                </span>
                <RatingDisc
                  scale="mood"
                  rating={mood === null ? null : (Math.round(mood) as Rating)}
                  faint={month > today.slice(0, 7)}
                />
                {rated.length > 0 && (
                  <>
                    <span className="tabular-nums">{number(mood)}</span>
                    <span className="flex items-center gap-0.5 tabular-nums text-muted">
                      <Zap size={12} aria-hidden /> {number(energy)}
                    </span>
                  </>
                )}
              </button>
            </li>
          )
        })}
      </ol>
    </Card>
  )
}
