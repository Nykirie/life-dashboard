import { CalendarDays } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Card } from '@/components/ui/Card'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { formatDay, shiftDate } from '@/features/tasks/dates'
import { useDateLocale } from '@/lib/useDateLocale'
import { SCALES } from './api'
import { useMoodYear } from './hooks'
import { ICONS } from './icons'

const DAYS = 7
const ROW = 'grid grid-cols-3 items-center gap-3 px-3'

interface Props {
  today: string
  /** The day that is being rated. */
  date: string
  onPick: (date: string) => void
}

/** The last week, day by day; a tap on a day opens it for rating. */
export function RecentDays({ today, date, onPick }: Props) {
  const { t } = useTranslation()
  const locale = useDateLocale()
  const days = Array.from({ length: DAYS }, (_, i) => i).reduce<string[]>(
    (list, i) => (i === 0 ? [today] : [...list, shiftDate('day', list[i - 1], -1)]),
    [],
  )
  // In the first days of January the week began in the old year.
  const newer = useMoodYear(Number(today.slice(0, 4)))
  const older = useMoodYear(Number(days[DAYS - 1].slice(0, 4)))
  const known = new Map([...(older.data ?? []), ...(newer.data ?? [])].map((d) => [d.date, d]))

  return (
    <Card title={t('mood.recent')} icon={CalendarDays} className="flex flex-col">
      <ErrorNote error={newer.error ?? older.error} />
      <div className={`${ROW} text-xs text-muted`} aria-hidden>
        <span />
        {SCALES.map((scale) => (
          <span key={scale}>{t(`mood.${scale}.name`)}</span>
        ))}
      </div>
      <ul className="flex flex-1 flex-col justify-between gap-1">
        {days.map((day) => {
          const entry = known.get(day)
          const name = formatDay(day, 'EEE d MMM', locale)
          const words = SCALES.map((scale) =>
            entry?.[scale] ? t(`mood.${scale}.${entry[scale]}`) : t('mood.notRated'),
          )
          return (
            <li key={day}>
              <button
                type="button"
                aria-label={`${name}: ${words.join(', ')}`}
                aria-pressed={day === date}
                onClick={() => onPick(day)}
                className={`${ROW} w-full rounded-xl py-1.5 text-left text-sm focus-visible:outline-2 focus-visible:outline-accent ${day === date ? 'bg-sage-soft' : 'hover:bg-soft'}`}
              >
                <span className="first-letter:uppercase">{name}</span>
                {SCALES.map((scale) => {
                  const rating = entry?.[scale]
                  if (!rating)
                    return (
                      <span key={scale} className="text-muted">
                        —
                      </span>
                    )
                  const Icon = ICONS[scale][rating - 1]
                  return (
                    <span key={scale} className="flex min-w-0 items-center gap-2">
                      <Icon size={18} className="shrink-0 text-accent" aria-hidden />
                      <span className="truncate">{t(`mood.${scale}.${rating}`)}</span>
                    </span>
                  )
                })}
              </button>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}
