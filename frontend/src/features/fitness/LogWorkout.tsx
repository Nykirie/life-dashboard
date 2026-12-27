import { useTranslation } from 'react-i18next'
import { WorkoutForm } from './WorkoutForm'
import type { Plan, TrainingItem } from './api'
import { useExercises, useNames, usePlans, usePrograms, useProgress, useWorkouts } from './hooks'
import { itemName } from './schedule'
import { HISTORY_DAYS, knownExercises, newWorkout, nextPlan } from './suggest'
import { shiftDate } from '@/features/tasks/dates'

interface Props {
  today: string
  /** What was planned; absent for something else. */
  item?: TrainingItem
  /** The training day that was picked; without one, the next of the program. */
  plan?: Plan | null
  onClose: () => void
}

/** Opens the form for a planned training with everything that is already known filled in. */
export function LogWorkout({ today, item, plan, onClose }: Props) {
  const { t } = useTranslation()
  const { show } = useNames()
  const { data: plans } = usePlans()
  const programs = usePrograms()
  const progress = useProgress()
  const { data: exercises } = useExercises()
  const workouts = useWorkouts(shiftDate('day', today, -HISTORY_DAYS), today)
  if (!plans || !programs.data || !progress.data || !workouts.data) return null

  const kind = item?.kind ?? 'GYM'
  const next = () => plans.find((p) => p.name === item?.title) ?? nextPlan(plans, workouts.data)
  const chosen =
    item?.kind === 'GYM' ? (plan === undefined ? next() : (plan ?? undefined)) : undefined
  return (
    <WorkoutForm
      initial={{
        ...newWorkout(today, chosen, progress.data),
        kind,
        ...(item && !chosen && { title: itemName(t, item, show) }),
      }}
      today={today}
      plans={plans}
      programs={programs.data}
      progress={progress.data}
      knownNames={knownExercises(plans, progress.data, exercises)}
      onClose={onClose}
    />
  )
}
