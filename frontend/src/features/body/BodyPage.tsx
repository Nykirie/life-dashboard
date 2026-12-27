import { addDays, format, parseISO } from 'date-fns'
import { ChevronLeft, ChevronRight, Dumbbell, HeartPulse } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Card } from '@/components/ui/Card'
import { Chip } from '@/components/ui/Chip'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { IconButton } from '@/components/ui/IconButton'
import type { Me } from '@/features/auth/api'
import { useMe } from '@/features/auth/useMe'
import { useSchedule, useWorkoutsAround } from '@/features/fitness/hooks'
import { plannedOn } from '@/features/fitness/schedule'
import { useWorkoutText } from '@/features/fitness/useWorkoutText'
import { FoodToday } from '@/features/meals/FoodToday'
import { formatDay } from '@/features/tasks/dates'
import { useDateLocale } from '@/lib/useDateLocale'
import { useToday } from '@/lib/useToday'
import { BodyLine, BodyRow } from './BodyRow'
import { SleepRow, StretchRow, WaterRow } from './BodyTracker'
import { BuddyCard } from './BuddyCard'
import { LastDays } from './LastDays'
import { LeftToday } from './LeftToday'
import { MeasurementsCard } from './MeasurementsCard'
import { emptyDay } from './api'
import { useBodyAround } from './hooks'

const shift = (date: string, days: number) => format(addDays(parseISO(date), days), 'yyyy-MM-dd')

/** Three in a row where the week fits without scrolling; the measurements need the least room. */
const THREE = '@min-[1190px]:grid-cols-[1.15fr_1.15fr_0.8fr]'

function BodyContent({ me }: { me: Me }) {
  const { t } = useTranslation()
  const locale = useDateLocale()
  const today = useToday(me.timeZone)
  const readOnly = !me.editPastDays
  const [chosen, setChosen] = useState<string | null>(null)
  const date = chosen ?? today
  // The last week stays while its days are looked at; an older day brings the week before it.
  const end = date > shift(today, -7) ? today : date
  const from = shift(end, -6)
  const body = useBodyAround(from, end)
  const workouts = useWorkoutsAround(from, end)
  const schedule = useSchedule(from, end)
  const workoutText = useWorkoutText()
  const byDate = new Map(body.data?.map((d) => [d.date, d]))
  // A stretching class counts as stretching too.
  const withClasses = new Map(byDate)
  for (const { kind, date: on, durationMinutes } of workouts.data ?? []) {
    if (kind !== 'STRETCH') continue
    const day = withClasses.get(on) ?? emptyDay(on)
    withClasses.set(on, { ...day, stretchMinutes: day.stretchMinutes + (durationMinutes ?? 0) })
  }
  const days = Array.from({ length: 7 }, (_, i) => shift(from, i))
  const ofDay = workouts.data?.filter((w) => w.date === date) ?? []
  const day = byDate.get(date) ?? emptyDay(date)
  const show = (target: string) => setChosen(target === today ? null : target)
  const go = (by: number) => show(shift(date, by))

  return (
    <div className="@container space-y-5">
      {/* The date is last, so that the buttons stay in place while it changes. */}
      <div className="flex items-center gap-2">
        <IconButton icon={ChevronLeft} label={t('body.previousDay')} onClick={() => go(-1)} />
        <IconButton
          icon={ChevronRight}
          label={t('body.nextDay')}
          disabled={date === today}
          onClick={() => go(1)}
        />
        <Chip on={date === today} onClick={() => setChosen(null)}>
          {t('tasks.today')}
        </Chip>
        <h2 className="ml-2 font-medium text-xl first-letter:uppercase" aria-live="polite">
          {formatDay(date, 'EEEE, d MMMM', locale)}
        </h2>
      </div>
      <ErrorNote error={body.error ?? workouts.error ?? schedule.error} />
      <div className="grid gap-5 lg:grid-cols-2">
        <Card title={t('body.trackerTitle')} icon={HeartPulse}>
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
            {body.data && (
              <div>
                <LeftToday
                  date={date}
                  isToday={date === today}
                  waterMl={day.waterMl}
                  meals={me.enabledModules.includes('meals')}
                />
              </div>
            )}
          </div>
        </Card>
        {body.data && workouts.data && schedule.data ? (
          <BuddyCard
            today={today}
            body={day}
            planned={plannedOn(schedule.data, date).filter((i) => i.kind !== 'STRETCH')}
            workedOut={ofDay.some((w) => w.kind !== 'STRETCH')}
            meals={me.enabledModules.includes('meals')}
          />
        ) : (
          <div className="min-h-64 animate-pulse rounded-2xl bg-soft" />
        )}
      </div>
      <div
        className={`grid gap-5 lg:grid-cols-2 ${me.enabledModules.includes('meals') ? THREE : ''}`}
      >
        {me.enabledModules.includes('meals') && <FoodToday date={date} />}
        <LastDays
          days={days}
          chosen={date}
          onPick={show}
          entries={withClasses}
          workoutDates={new Set(workouts.data?.map((w) => w.date))}
        />
        <MeasurementsCard
          heightCm={me.heightCm}
          date={date}
          readOnly={readOnly && date !== today}
        />
      </div>
    </div>
  )
}

export default function BodyPage() {
  const { data: me } = useMe()
  return me ? <BodyContent me={me} /> : null
}
