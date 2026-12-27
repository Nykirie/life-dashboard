import { format, parseISO, subDays } from 'date-fns'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { ErrorNote } from '@/components/ui/ErrorNote'
import type { Me } from '@/features/auth/api'
import { useMe } from '@/features/auth/useMe'
import { weekDays } from '@/features/tasks/dates'
import { useToday } from '@/lib/useToday'
import { BodyCard } from './BodyCard'
import { HeavierCard } from './HeavierCard'
import { MonthCard } from './MonthCard'
import { NextGymCard } from './NextGymCard'
import { TodayCard } from './TodayCard'
import { WeekCard } from './WeekCard'
import { WorkoutForm } from './WorkoutForm'
import type { Workout } from './api'
import {
  useAllPlans,
  useKnowledge,
  useExercises,
  useNames,
  usePrograms,
  useProgress,
  useSchedule,
  useWorkoutMutations,
  useWorkouts,
} from './hooks'
import { HISTORY_DAYS, knownExercises } from './suggest'

function FitnessContent({ me }: { me: Me }) {
  const { t } = useTranslation()
  const today = useToday(me.timeZone)
  const from = format(subDays(parseISO(today), HISTORY_DAYS), 'yyyy-MM-dd')
  const week = weekDays(today, me.weekStart)
  const { data: schedule, error: scheduleError } = useSchedule(week[0], week[6])
  const programs = usePrograms()
  const allPlans = useAllPlans()
  const workouts = useWorkouts(from, today)
  const progress = useProgress()
  const { data: exercises } = useExercises()
  const removeWorkout = useWorkoutMutations().remove
  const [editing, setEditing] = useState<Workout | null>(null)
  const [deleting, setDeleting] = useState<Workout | null>(null)

  const { show } = useNames()
  const knowledge = useKnowledge(today)
  const names = knownExercises(allPlans.data ?? [], progress.data ?? [], exercises)

  const ready = schedule && allPlans.data && programs.data && workouts.data && progress.data
  const error = scheduleError ?? programs.error ?? workouts.error ?? progress.error
  const confirmDelete = () =>
    deleting && removeWorkout.mutate(deleting.id, { onSettled: () => setDeleting(null) })

  return (
    <div className="space-y-5">
      <ErrorNote error={error ?? removeWorkout.error} />
      {!ready && !error && <p>{t('common.loading')}</p>}
      {ready && (
        <>
          <TodayCard
            today={today}
            weekStart={me.weekStart}
            schedule={schedule}
            programs={programs.data}
            progress={progress.data}
            workouts={workouts.data}
            knowledge={knowledge}
          />
          <WeekCard
            today={today}
            weekStart={me.weekStart}
            schedule={schedule}
            workouts={workouts.data}
          />

          <div className="grid items-stretch gap-5 lg:grid-cols-2">
            <BodyCard today={today} weekStart={me.weekStart} knowledge={knowledge} />
            <div className="flex min-w-0 flex-col gap-5">
              <NextGymCard
                today={today}
                schedule={schedule}
                knowledge={knowledge}
                hasPrograms={programs.data.length > 0}
              />
              <HeavierCard progress={progress.data} from={from} />
              <MonthCard
                today={today}
                weekStart={me.weekStart}
                onEdit={setEditing}
                onDelete={setDeleting}
              />
            </div>
          </div>
        </>
      )}

      {editing && ready && (
        <WorkoutForm
          id={editing.id}
          initial={editing}
          plans={allPlans.data}
          programs={programs.data}
          progress={progress.data}
          today={today}
          knownNames={names}
          onClose={() => setEditing(null)}
        />
      )}
      {deleting && (
        <ConfirmDialog
          title={t('fitness.deleteTitle')}
          message={t('fitness.deleteWorkoutBody', { name: show(deleting.title) })}
          confirmLabel={t('common.delete')}
          busy={removeWorkout.isPending}
          onCancel={() => setDeleting(null)}
          onConfirm={confirmDelete}
        />
      )}
    </div>
  )
}

export default function FitnessPage() {
  const { data: me } = useMe()
  return me ? <FitnessContent me={me} /> : null
}
