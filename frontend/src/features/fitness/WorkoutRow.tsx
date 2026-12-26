import { Dumbbell } from 'lucide-react'
import { useState } from 'react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { Pill } from '@/components/ui/Pill'
import { BodyRow } from '@/features/body/BodyRow'
import { shiftDate } from '@/features/tasks/dates'
import { WorkoutForm } from './WorkoutForm'
import { usePlans, useProgress, useWorkouts } from './hooks'
import { HISTORY_DAYS, knownExercises, newWorkout, nextPlan } from './suggest'

/** The workout of today on the home screen: what is next, or what is done. */
export function WorkoutRow({ today, end }: { today: string; end?: ReactNode }) {
  const { t } = useTranslation()
  const plans = usePlans()
  const workouts = useWorkouts(shiftDate('day', today, -HISTORY_DAYS), today)
  const progress = useProgress()
  const [logging, setLogging] = useState(false)
  const done = workouts.data?.filter((w) => w.date === today) ?? []
  const next = plans.data && workouts.data && nextPlan(plans.data, workouts.data)

  return (
    <BodyRow icon={<Dumbbell size={22} className="text-accent" aria-hidden />} end={end}>
      <div className="flex justify-between gap-3 text-sm">
        <span>{t('body.workout')}</span>
        <span className="min-w-0 break-words text-right text-muted">
          {done.length > 0
            ? done.map((w) => w.title).join(', ')
            : next && t('fitness.nextNamed', { name: next.name })}
        </span>
      </div>
      <Pill disabled={!progress.data || !plans.data} onClick={() => setLogging(true)}>
        {t(done.length > 0 ? 'fitness.other' : 'fitness.log')}
      </Pill>
      <ErrorNote error={plans.error ?? workouts.error ?? progress.error} />
      {logging && (
        <WorkoutForm
          initial={newWorkout(today, done.length > 0 ? undefined : next, progress.data ?? [])}
          today={today}
          knownNames={knownExercises(plans.data ?? [], progress.data ?? [])}
          onClose={() => setLogging(false)}
        />
      )}
    </BodyRow>
  )
}
