import { addDays, format, parseISO } from 'date-fns'
import { CalendarDays, Check, ChevronLeft, ChevronRight, Dumbbell, HeartPulse } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Card } from '@/components/ui/Card'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { IconButton } from '@/components/ui/IconButton'
import type { Me } from '@/features/auth/api'
import { useMe } from '@/features/auth/useMe'
import { FillInLink } from '@/features/dashboard/FillInLink'
import type { Workout } from '@/features/fitness/api'
import { useWorkouts } from '@/features/fitness/hooks'
import { FoodToday } from '@/features/meals/FoodToday'
import { formatDay } from '@/features/tasks/dates'
import { formatNumber } from '@/lib/numbers'
import { useDateLocale } from '@/lib/useDateLocale'
import { useToday } from '@/lib/useToday'
import { BodyLine, BodyRow } from './BodyRow'
import { SleepRow, StretchRow, WaterRow } from './BodyTracker'
import { emptyDay } from './api'
import { useBodyRange } from './hooks'

const shift = (date: string, days: number) => format(addDays(parseISO(date), days), 'yyyy-MM-dd')

function BodyContent({ me }: { me: Me }) {
  const { t, i18n } = useTranslation()
  const locale = useDateLocale()
  const today = useToday(me.timeZone)
  const readOnly = !me.editPastDays
  const [chosen, setChosen] = useState<string | null>(null)
  const date = chosen ?? today
  const from = shift(date, -6)
  const body = useBodyRange(from, date)
  const workouts = useWorkouts(from, date)
  const byDate = new Map(body.data?.map((d) => [d.date, d]))
  const days = Array.from({ length: 7 }, (_, i) => shift(date, -i))
  const ofDay = workouts.data?.filter((w) => w.date === date) ?? []
  const day = byDate.get(date) ?? emptyDay(date)
  const workoutText = ({ title, durationMinutes }: Workout) =>
    durationMinutes === null ? title : `${title} · ${t('body.minutes', { count: durationMinutes })}`
  const go = (by: number) => setChosen(shift(date, by) === today ? null : shift(date, by))

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2">
        <IconButton icon={ChevronLeft} label={t('body.previousDay')} onClick={() => go(-1)} />
        <h2 className="font-medium text-xl first-letter:uppercase" aria-live="polite">
          {formatDay(date, 'EEEE, d MMMM', locale)}
        </h2>
        <IconButton
          icon={ChevronRight}
          label={t('body.nextDay')}
          disabled={date === today}
          onClick={() => go(1)}
        />
      </div>
      <ErrorNote error={body.error ?? workouts.error} />
      <div className="grid gap-5 lg:grid-cols-2">
        <Card title={t('body.trackerTitle')} icon={HeartPulse} action={readOnly && <FillInLink />}>
          <div className="-my-3 divide-y divide-line *:py-3">
            {body.data ? (
              <>
                <div>
                  <WaterRow day={day} readOnly={readOnly} />
                </div>
                <div>
                  <SleepRow day={day} readOnly={readOnly} />
                </div>
                <div>
                  <StretchRow day={day} readOnly={readOnly} />
                </div>
              </>
            ) : (
              <p>{t('common.loading')}</p>
            )}
            <div>
              <BodyRow icon={<Dumbbell size={22} className="text-accent" aria-hidden />}>
                <BodyLine
                  label={t('body.workout')}
                  text={
                    workouts.data &&
                    (ofDay.length > 0 ? ofDay.map(workoutText).join(', ') : t('body.noWorkout'))
                  }
                >
                  <Link to="/fitness" className="text-muted hover:underline">
                    {t('body.openFitness')}
                  </Link>
                </BodyLine>
              </BodyRow>
            </div>
          </div>
        </Card>
        {/* Kept free for the pet that is still to come. */}
        <div
          aria-hidden
          className="hidden rounded-2xl border border-line bg-white shadow-xs lg:block"
        />
        {me.enabledModules.includes('meals') && <FoodToday date={date} />}
        <Card title={t('body.lastDays')} icon={CalendarDays}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm tabular-nums">
              <thead className="text-xs text-muted">
                <tr>
                  {['day', 'waterLiters', 'sleepHours', 'stretchMinutes', 'workout'].map(
                    (column) => (
                      <th key={column} scope="col" className="px-2 pb-1 text-left font-medium">
                        {t(`body.${column}`)}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {days.map((d) => {
                  const entry = byDate.get(d)
                  return (
                    <tr key={d} className="border-t border-line">
                      <th
                        scope="row"
                        className="whitespace-nowrap px-2 py-1.5 text-left font-normal"
                      >
                        {formatDay(d, 'EEE d MMM', locale)}
                      </th>
                      <td className="px-2">
                        {entry?.waterMl ? formatNumber(entry.waterMl / 1000, i18n.language) : '—'}
                      </td>
                      <td className="px-2">
                        {formatNumber(entry?.sleepHours ?? null, i18n.language)}
                      </td>
                      <td className="px-2">{entry?.stretchMinutes || '—'}</td>
                      <td className="px-2">
                        {workouts.data?.some((w) => w.date === d) ? (
                          <Check size={16} aria-label={t('body.yes')} />
                        ) : (
                          '—'
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  )
}

export default function BodyPage() {
  const { data: me } = useMe()
  return me ? <BodyContent me={me} /> : null
}
