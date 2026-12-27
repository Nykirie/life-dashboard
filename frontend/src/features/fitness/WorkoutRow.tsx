import { Dumbbell } from 'lucide-react'
import { useState } from 'react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { Pill } from '@/components/ui/Pill'
import { BodyLine, BodyRow } from '@/features/body/BodyRow'
import { shiftDate } from '@/features/tasks/dates'
import { LogWorkout } from './LogWorkout'
import { useNames, useSchedule, useWorkouts } from './hooks'
import { doneAs, itemName, plannedOn } from './schedule'
import { HISTORY_DAYS, nextPlan } from './suggest'

/** The training of today on the home screen: what is done and what is next. */
export function WorkoutRow({ today, end }: { today: string; end?: ReactNode }) {
  const { t } = useTranslation()
  const schedule = useSchedule(today, today)
  const workouts = useWorkouts(shiftDate('day', today, -HISTORY_DAYS), today)
  const { show } = useNames()
  const [logging, setLogging] = useState(false)
  const done = workouts.data?.filter((w) => w.date === today) ?? []
  const planned = schedule.data && plannedOn(schedule.data, today)
  const next = planned?.find((item) => !doneAs(item, done))
  const resting = planned?.length === 0 && schedule.data?.days.some((day) => day.date === today)
  const plan = schedule.data && workouts.data && nextPlan(schedule.data.plans, workouts.data)
  const nextName = next
    ? [next.startTime, itemName(t, next, show)].filter(Boolean).join(' ')
    : done.length === 0 && !resting && plan && show(plan.name)
  const text = [
    ...done.map((w) => show(w.title)),
    ...(nextName ? [t('fitness.nextNamed', { name: nextName })] : []),
  ]

  return (
    <BodyRow icon={<Dumbbell size={22} className="text-accent" aria-hidden />} end={end}>
      <BodyLine
        label={t('body.workout')}
        text={text.length > 0 ? text.join(' · ') : resting && t('fitness.rest')}
      >
        <Pill disabled={!schedule.data || !workouts.data} onClick={() => setLogging(true)}>
          {t(nextName ? 'fitness.log' : 'fitness.other')}
        </Pill>
      </BodyLine>
      <ErrorNote error={schedule.error ?? workouts.error} />
      {logging && (
        <LogWorkout
          today={today}
          item={
            next ??
            (nextName && plan ? { kind: 'GYM', title: plan.name, startTime: null } : undefined)
          }
          onClose={() => setLogging(false)}
        />
      )}
    </BodyRow>
  )
}
