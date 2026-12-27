import { format, parseISO, subDays } from 'date-fns'
import { Dumbbell, History, Pencil, Play, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { EmptyNote } from '@/components/ui/EmptyNote'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { IconButton } from '@/components/ui/IconButton'
import type { Me } from '@/features/auth/api'
import { useMe } from '@/features/auth/useMe'
import { formatDay } from '@/features/tasks/dates'
import { formatNumber } from '@/lib/numbers'
import { useDateLocale } from '@/lib/useDateLocale'
import { useToday } from '@/lib/useToday'
import { PlanForm } from './PlanForm'
import { ProgressCard } from './ProgressCard'
import { WorkoutForm } from './WorkoutForm'
import type { Plan, Workout, WorkoutExercise, WorkoutInput } from './api'
import { usePlanMutations, usePlans, useProgress, useWorkoutMutations, useWorkouts } from './hooks'
import { HISTORY_DAYS, knownExercises, newWorkout, nextPlan } from './suggest'
import { sampleDate, weekdaysFrom } from './weekdays'

function useSetsText() {
  const { t, i18n } = useTranslation()
  return ({ sets, reps, weightKg }: Omit<WorkoutExercise, 'name'>) =>
    `${sets} × ${reps}` +
    (weightKg === null
      ? ''
      : ` · ${t('fitness.kg', { value: formatNumber(weightKg, i18n.language) })}`)
}

function FitnessContent({ me }: { me: Me }) {
  const { t } = useTranslation()
  const locale = useDateLocale()
  const setsText = useSetsText()
  const today = useToday(me.timeZone)
  const plans = usePlans()
  const workouts = useWorkouts(format(subDays(parseISO(today), HISTORY_DAYS), 'yyyy-MM-dd'), today)
  const progress = useProgress()
  const removePlan = usePlanMutations().remove
  const removeWorkout = useWorkoutMutations().remove
  const [planForm, setPlanForm] = useState<{ plan?: Plan } | null>(null)
  const [workoutForm, setWorkoutForm] = useState<{ id?: string; initial: WorkoutInput } | null>(
    null,
  )
  const [deleting, setDeleting] = useState<{ plan: Plan } | { workout: Workout } | null>(null)

  const ready = plans.data && workouts.data && progress.data
  const suggested = ready && nextPlan(plans.data, workouts.data)
  const knownNames = knownExercises(plans.data ?? [], progress.data ?? [])

  const start = (plan?: Plan) =>
    setWorkoutForm({ initial: newWorkout(today, plan, progress.data ?? []) })
  const confirmDelete = () => {
    if (!deleting) return
    const onSettled = () => setDeleting(null)
    if ('plan' in deleting) removePlan.mutate(deleting.plan.id, { onSettled })
    else removeWorkout.mutate(deleting.workout.id, { onSettled })
  }

  return (
    <div className="space-y-5">
      <ErrorNote
        error={
          plans.error ?? workouts.error ?? progress.error ?? removePlan.error ?? removeWorkout.error
        }
      />
      {!ready && !plans.error && <p>{t('common.loading')}</p>}
      {ready && (
        <>
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-soft p-4">
            <p className="min-w-48 flex-1">
              {suggested ? (
                <>
                  <span className="block text-sm text-muted">{t('fitness.next')}</span>
                  <span className="font-medium text-xl">{suggested.name}</span>
                </>
              ) : (
                t('fitness.empty')
              )}
            </p>
            {suggested && (
              <Button className="inline-flex items-center gap-1.5" onClick={() => start(suggested)}>
                <Play size={16} aria-hidden /> {t('fitness.log')}
              </Button>
            )}
            <Button variant="secondary" onClick={() => start()}>
              {t('fitness.other')}
            </Button>
          </div>

          <div className="grid items-start gap-5 lg:grid-cols-2">
            <Card
              title={t('fitness.program')}
              icon={Dumbbell}
              action={
                <IconButton
                  icon={Plus}
                  label={t('fitness.newPlan')}
                  onClick={() => setPlanForm({})}
                />
              }
            >
              {plans.data.length === 0 && (
                <EmptyNote
                  text={t('fitness.noPlans')}
                  action={t('fitness.addPlan')}
                  onAction={() => setPlanForm({})}
                />
              )}
              <ul className="divide-y divide-line">
                {plans.data.map((plan) => (
                  <li key={plan.id} className="flex items-start gap-1 py-2">
                    <details className="min-w-0 flex-1">
                      <summary className="cursor-pointer break-words">
                        {plan.name}{' '}
                        <span className="text-sm text-muted">
                          {weekdaysFrom(me.weekStart)
                            .filter((day) => plan.weekdays.includes(day))
                            .map((day) => formatDay(sampleDate(day), 'EEE', locale))
                            .join(', ')}
                        </span>
                      </summary>
                      <ul className="mt-2 space-y-1 text-sm">
                        {plan.exercises.map((e, i) => (
                          <li key={i} className="flex justify-between gap-3">
                            <span className="min-w-0 break-words">{e.name}</span>
                            <span className="shrink-0 tabular-nums text-muted">
                              {e.sets} × {e.reps}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </details>
                    <IconButton
                      icon={Play}
                      label={t('fitness.logNamed', { name: plan.name })}
                      onClick={() => start(plan)}
                    />
                    <IconButton
                      icon={Pencil}
                      label={t('fitness.editNamed', { name: plan.name })}
                      onClick={() => setPlanForm({ plan })}
                    />
                    <IconButton
                      icon={Trash2}
                      label={t('fitness.deleteNamed', { name: plan.name })}
                      onClick={() => setDeleting({ plan })}
                    />
                  </li>
                ))}
              </ul>
            </Card>

            <div className="min-w-0 space-y-5">
              <ProgressCard progress={progress.data} />
              <Card title={t('fitness.history')} icon={History}>
                {workouts.data.length === 0 && (
                  <EmptyNote
                    text={t('fitness.noWorkouts')}
                    action={t('fitness.addWorkout')}
                    onAction={() => start()}
                  />
                )}
                <ul className="divide-y divide-line">
                  {workouts.data.map((workout) => {
                    const { id, ...initial } = workout
                    const day = formatDay(workout.date, 'd MMM', locale)
                    const name = `${workout.title}, ${day}`
                    return (
                      <li key={id} className="flex items-start gap-1 py-2">
                        <details className="min-w-0 flex-1">
                          <summary className="cursor-pointer break-words">
                            {workout.title}{' '}
                            <span className="text-sm text-muted">
                              {day}
                              {workout.durationMinutes !== null &&
                                ` · ${t('body.minutes', { count: workout.durationMinutes })}`}
                            </span>
                          </summary>
                          <ul className="mt-2 space-y-1 text-sm">
                            {workout.exercises.map((e, i) => (
                              <li key={i} className="flex justify-between gap-3">
                                <span className="min-w-0 break-words">{e.name}</span>
                                <span className="shrink-0 tabular-nums text-muted">
                                  {setsText(e)}
                                </span>
                              </li>
                            ))}
                          </ul>
                          {workout.notes && (
                            <p className="mt-2 whitespace-pre-wrap break-words text-sm">
                              {workout.notes}
                            </p>
                          )}
                        </details>
                        <IconButton
                          icon={Pencil}
                          label={t('fitness.editNamed', { name })}
                          onClick={() => setWorkoutForm({ id, initial })}
                        />
                        <IconButton
                          icon={Trash2}
                          label={t('fitness.deleteNamed', { name })}
                          onClick={() => setDeleting({ workout })}
                        />
                      </li>
                    )
                  })}
                </ul>
              </Card>
            </div>
          </div>
        </>
      )}

      {planForm && (
        <PlanForm
          {...planForm}
          weekStart={me.weekStart}
          knownNames={knownNames}
          onClose={() => setPlanForm(null)}
        />
      )}
      {workoutForm && (
        <WorkoutForm
          {...workoutForm}
          today={today}
          knownNames={knownNames}
          onClose={() => setWorkoutForm(null)}
        />
      )}
      {deleting && (
        <ConfirmDialog
          title={t('fitness.deleteTitle')}
          message={
            'plan' in deleting
              ? t('fitness.deletePlanBody', { name: deleting.plan.name })
              : t('fitness.deleteWorkoutBody', { name: deleting.workout.title })
          }
          confirmLabel={t('common.delete')}
          busy={removePlan.isPending || removeWorkout.isPending}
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
