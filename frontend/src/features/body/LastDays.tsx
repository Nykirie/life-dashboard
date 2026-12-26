import { CalendarDays, Check } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Bar } from '@/components/charts/AmountBar'
import { FillIcon } from '@/components/charts/FillIcon'
import { Card } from '@/components/ui/Card'
import { formatDay } from '@/features/tasks/dates'
import { formatNumber } from '@/lib/numbers'
import { useDateLocale } from '@/lib/useDateLocale'
import { SLEEP_GOAL_HOURS, STRETCH_FULL_MINUTES, WATER_GOAL_ML, emptyDay } from './api'
import type { BodyDay } from './api'

interface Props {
  /** From the oldest to the newest; the newest is the one that is open. */
  days: string[]
  entries: Map<string, BodyDay>
  workoutDates: Set<string>
}

/** The week at a glance: the same drops and moons as in the tracker, one for each day. */
export function LastDays({ days, entries, workoutDates }: Props) {
  const { t, i18n } = useTranslation()
  const locale = useDateLocale()
  const number = (value: number | null) => (
    <span className="mt-1 block text-xs">
      {value ? formatNumber(value, i18n.language) : <span className="text-muted">—</span>}
    </span>
  )
  const rows: { id: string; cell: (day: BodyDay) => ReactNode }[] = [
    {
      id: 'waterLiters',
      cell: ({ waterMl }) => (
        <>
          <FillIcon shape="drop" value={waterMl} target={WATER_GOAL_ML} />
          {number(waterMl / 1000)}
        </>
      ),
    },
    {
      id: 'sleepHours',
      cell: ({ sleepHours }) => (
        <>
          <FillIcon shape="moon" value={sleepHours ?? 0} target={SLEEP_GOAL_HOURS} />
          {number(sleepHours)}
        </>
      ),
    },
    {
      id: 'stretchMinutes',
      cell: ({ stretchMinutes }) => (
        <>
          <div className="w-full max-w-10">
            <Bar value={stretchMinutes} target={STRETCH_FULL_MINUTES} />
          </div>
          {number(stretchMinutes)}
        </>
      ),
    },
    {
      id: 'workout',
      cell: ({ date }) =>
        workoutDates.has(date) ? (
          <span className="flex size-5 items-center justify-center rounded-full bg-accent text-white">
            <Check size={13} strokeWidth={3} aria-label={t('body.yes')} />
          </span>
        ) : (
          <span className="size-5 rounded-full border border-line">
            <span className="sr-only">—</span>
          </span>
        ),
    },
  ]

  return (
    <Card title={t('body.lastDays')} icon={CalendarDays}>
      <div className="overflow-x-auto">
        <table className="w-full table-fixed text-sm tabular-nums">
          <thead className="text-xs">
            <tr>
              <td className="w-28" />
              {days.map((day, i) => (
                <th
                  key={day}
                  scope="col"
                  aria-label={formatDay(day, 'EEEE, d MMMM', locale)}
                  className={`w-11 pb-2 text-center ${i === days.length - 1 ? 'font-semibold' : 'font-normal text-muted'}`}
                >
                  <span className="block first-letter:uppercase">
                    {formatDay(day, 'EEEEEE', locale)}
                  </span>
                  {formatDay(day, 'd', locale)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ id, cell }) => (
              <tr key={id} className="border-t border-line">
                <th scope="row" className="py-2.5 pr-2 text-left font-medium">
                  {t(`body.${id}`)}
                </th>
                {days.map((day) => (
                  <td key={day} className="py-2.5 align-middle">
                    <div className="flex flex-col items-center">
                      {cell(entries.get(day) ?? emptyDay(day))}
                    </div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  )
}
