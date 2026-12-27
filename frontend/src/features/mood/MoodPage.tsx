import { Smile } from 'lucide-react'
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Card } from '@/components/ui/Card'
import { ErrorNote } from '@/components/ui/ErrorNote'
import type { Me } from '@/features/auth/api'
import { useMe } from '@/features/auth/useMe'
import { FillInLink } from '@/features/dashboard/FillInLink'
import { monthStartOf, shiftDate } from '@/features/tasks/dates'
import { useToday } from '@/lib/useToday'
import { usePrefetch } from '@/lib/usePrefetch'
import { DayPicker } from './DayPicker'
import { MoodCalendar } from './MoodCalendar'
import { MoodMonthChart } from './MoodMonthChart'
import { MoodPicker } from './MoodPicker'
import { MoodYear } from './MoodYear'
import { RecentDays } from './RecentDays'
import { moodYear, useMoodYear } from './hooks'

const endOfMonth = (date: string) => shiftDate('day', shiftDate('month', monthStartOf(date), 1), -1)

function MoodContent({ me }: { me: Me }) {
  const { t } = useTranslation()
  const today = useToday(me.timeZone)
  const readOnly = !me.editPastDays
  // null follows today, also past midnight.
  const [picked, setPicked] = useState<string | null>(null)
  const date = picked ?? today
  const year = Number(date.slice(0, 4))
  const { data, isPending, error } = useMoodYear(year)
  usePrefetch(moodYear(year - 1))

  const inMonth = (data ?? []).filter((d) => d.date.startsWith(date.slice(0, 7)))
  const picker = useRef<HTMLDivElement>(null)

  const pick = (day: string) => setPicked(day >= today ? null : day)
  /** A month opens on its last day, the current one on today. */
  const goToMonth = (month: string) => pick(endOfMonth(month))
  const rate = (day: string) => {
    pick(day)
    picker.current?.scrollIntoView?.({ block: 'start', behavior: 'smooth' })
  }

  return (
    <div className="space-y-5">
      <ErrorNote error={error} />
      <div
        ref={picker}
        className="grid scroll-mt-28 gap-5 lg:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_11.5rem]"
      >
        <Card title={t('mood.howWasIt')} icon={Smile} action={readOnly && <FillInLink />}>
          <div className="space-y-4">
            <div>
              <DayPicker today={today} date={date} weekStart={me.weekStart} onPick={pick} />
              {!readOnly && <p className="mt-1.5 text-xs text-muted">{t('mood.dayHint')}</p>}
            </div>
            {data && (
              <MoodPicker
                key={date}
                date={date}
                readOnly={readOnly}
                value={data.find((d) => d.date === date) ?? null}
              />
            )}
          </div>
        </Card>
        <RecentDays today={today} date={date} onPick={pick} />
        {isPending && <div className="h-40 animate-pulse rounded-2xl bg-soft lg:col-span-2" />}
        {data && (
          <>
            <MoodCalendar
              today={today}
              date={date}
              weekStart={me.weekStart}
              entries={inMonth}
              onPick={rate}
              onMonth={(direction) => goToMonth(shiftDate('month', monthStartOf(date), direction))}
            />
            <MoodMonthChart length={Number(endOfMonth(date).slice(8))} entries={inMonth} />
            <MoodYear
              today={today}
              date={date}
              entries={data}
              onMonth={goToMonth}
              onYear={(target) => goToMonth(`${target}-12-01`)}
            />
          </>
        )}
      </div>
    </div>
  )
}

export default function MoodPage() {
  const { data: me } = useMe()
  return me ? <MoodContent me={me} /> : null
}
