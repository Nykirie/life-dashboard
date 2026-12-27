import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { IconButton } from '@/components/ui/IconButton'
import type { WeekStart } from '@/features/auth/api'
import { formatDay, monthGrid, monthStartOf, periodLabel, shiftDate } from '@/features/tasks/dates'
import { useDateLocale } from '@/lib/useDateLocale'

const FIRST = '2000-01-01'
const daysBetween = (from: string, to: string) =>
  Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000)

interface Props {
  today: string
  date: string
  weekStart: WeekStart
  onPick: (date: string) => void
}

/** The chosen day between two arrows; the date itself opens a small calendar. */
export function DayPicker({ today, date, weekStart, onPick }: Props) {
  const { t, i18n } = useTranslation()
  const locale = useDateLocale()
  // The month in the open calendar, null while it is closed.
  const [month, setMonth] = useState<string | null>(null)
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const chosen = useRef<HTMLButtonElement>(null)
  const open = month !== null

  useEffect(() => {
    if (!open) return
    chosen.current?.focus()
    const outside = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setMonth(null)
    }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [open])

  const close = () => {
    setMonth(null)
    trigger.current?.focus()
  }
  const go = (days: number) => {
    setMonth(null)
    onPick(shiftDate('day', date, days))
  }
  const ago = daysBetween(date, today)
  const weeks = month ? monthGrid(month, weekStart) : []
  const sameYear = date.slice(0, 4) === today.slice(0, 4)

  return (
    <div
      ref={root}
      className="relative"
      onKeyDown={(e) => {
        if (open && e.key === 'Escape') close()
      }}
    >
      <div className="flex items-center justify-between rounded-xl bg-sage-soft px-1 text-sm">
        <IconButton
          icon={ChevronLeft}
          label={t('body.previousDay')}
          disabled={date <= FIRST}
          onClick={() => go(-1)}
        />
        <button
          ref={trigger}
          type="button"
          aria-haspopup="dialog"
          aria-expanded={open}
          title={t('mood.chooseDay')}
          onClick={() => setMonth(open ? null : monthStartOf(date))}
          className="flex min-w-0 items-center gap-1.5 rounded-lg px-2 py-2 hover:underline focus-visible:outline-2 focus-visible:outline-accent"
        >
          <span className="truncate font-medium first-letter:uppercase">
            {formatDay(date, sameYear ? 'EEEE, d MMMM' : 'd MMMM yyyy', locale)}
          </span>
          {ago <= 7 && (
            <span className="shrink-0 text-muted">
              {new Intl.RelativeTimeFormat(i18n.language, { numeric: 'auto' }).format(-ago, 'day')}
            </span>
          )}
          <ChevronDown size={14} className="shrink-0" aria-hidden />
        </button>
        <IconButton
          icon={ChevronRight}
          label={t('body.nextDay')}
          disabled={date >= today}
          onClick={() => go(1)}
        />
      </div>
      {month && (
        <div
          role="dialog"
          aria-label={t('mood.chooseDay')}
          className="absolute inset-x-0 top-full z-20 mt-1 rounded-2xl border border-line bg-white p-3 text-sm shadow-lg"
        >
          <div className="mb-1 flex items-center justify-between">
            <IconButton
              icon={ChevronLeft}
              label={t('mood.previousMonth')}
              disabled={month <= FIRST}
              onClick={() => setMonth(shiftDate('month', month, -1))}
            />
            <span className="font-medium" aria-live="polite">
              {periodLabel('month', month, weekStart, locale)}
            </span>
            <IconButton
              icon={ChevronRight}
              label={t('mood.nextMonth')}
              disabled={month >= monthStartOf(today)}
              onClick={() => setMonth(shiftDate('month', month, 1))}
            />
          </div>
          <div className="grid grid-cols-7 text-center">
            {weeks[0].map((day) => (
              <span key={day} aria-hidden className="py-1 text-xs text-muted">
                {formatDay(day, 'EEEEEE', locale)}
              </span>
            ))}
            {weeks.flat().map((day) =>
              day.slice(0, 7) !== month.slice(0, 7) ? (
                <span key={day} />
              ) : (
                <button
                  key={day}
                  ref={day === date ? chosen : undefined}
                  type="button"
                  aria-label={formatDay(day, 'd MMMM yyyy', locale)}
                  aria-pressed={day === date}
                  disabled={day > today}
                  onClick={() => {
                    onPick(day)
                    close()
                  }}
                  className={`rounded-lg py-1.5 focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-35 ${day === date ? 'bg-accent text-white' : 'enabled:hover:bg-soft'} ${day === today ? 'font-semibold' : ''}`}
                >
                  {formatDay(day, 'd', locale)}
                </button>
              ),
            )}
          </div>
        </div>
      )}
    </div>
  )
}
