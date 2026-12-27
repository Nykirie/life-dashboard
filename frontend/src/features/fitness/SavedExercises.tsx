import { Dumbbell, Plus } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { ExerciseForm } from './ExerciseForm'
import { ExerciseRow } from './ExerciseRow'
import type { Exercise, Muscle } from './api'
import {
  useAllPlans,
  useExerciseMuscles,
  useExerciseMutations,
  useExercises,
  useNames,
  useProgress,
  useSaveExerciseMuscles,
  useSaveName,
} from './hooks'
import { GROUPS, GROUP_NAMES, mainMuscle, musclesOfExercise } from './muscles'
import { inList, translationOf } from './names'
import { knownExercises } from './suggest'

/** Settings: the exercises to choose from, by muscle, and the muscles of those in the programs. */
export function SavedExercises() {
  const { t } = useTranslation()
  const { names, show } = useNames()
  const exercises = useExercises()
  const muscles = useExerciseMuscles()
  const plans = useAllPlans()
  const progress = useProgress()
  const { save, remove } = useExerciseMutations()
  const saveMuscles = useSaveExerciseMuscles()
  const saveName = useSaveName()
  const [open, setOpen] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)
  const [removed, setRemoved] = useState<Exercise | null>(null)

  const list = exercises.data ?? []
  const chosen = muscles.data ?? []
  const musclesOf = (name: string) => musclesOfExercise(name, chosen)
  const byName = (a: string, b: string) => show(a).localeCompare(show(b))
  const elsewhere = knownExercises(plans.data ?? [], progress.data ?? [])
    .filter((name) => !inList(name, list))
    .toSorted(byName)

  const removeOne = (exercise: Exercise) =>
    remove.mutate(exercise.id, { onSuccess: () => setRemoved(exercise) })
  const putBack = ({ mainMuscle: main, ...exercise }: Exercise) => {
    const others = musclesOf(exercise.name).filter((m) => m !== main)
    save.mutate(
      { input: { ...exercise, translation: null, muscles: [main, ...others] } },
      { onSuccess: () => setRemoved(null) },
    )
  }
  const row = (name: string, exercise?: Exercise) => (
    <ExerciseRow
      key={name}
      name={name}
      shown={show(name)}
      translation={translationOf(name, names) ?? ''}
      muscles={musclesOf(name)}
      exercise={exercise}
      open={open === name}
      onToggle={() => setOpen(open === name ? null : name)}
      onMuscles={(value: Muscle[]) => saveMuscles.mutate({ name, muscles: value })}
      onTranslation={saveName.mutate}
      onRemove={exercise && (() => removeOne(exercise))}
    />
  )
  const ready = exercises.data && muscles.data && plans.data && progress.data
  const error =
    exercises.error ??
    muscles.error ??
    plans.error ??
    progress.error ??
    save.error ??
    remove.error ??
    saveMuscles.error ??
    saveName.error

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm">{t('fitness.exercisesHint')}</p>
        <Button className="inline-flex items-center gap-1.5" onClick={() => setCreating(true)}>
          <Plus size={16} aria-hidden /> {t('fitness.newExercise')}
        </Button>
      </div>
      <ErrorNote error={error} />
      {!ready && !error && <p>{t('common.loading')}</p>}
      {ready && (
        <div className="grid items-start gap-5 lg:grid-cols-2">
          {GROUP_NAMES.map((group) => (
            <Card key={group} title={t(`fitness.group.${group}`)} icon={Dumbbell}>
              <div className="space-y-4">
                {GROUPS[group].map((muscle) => {
                  const ofMuscle = list
                    .filter((e) => mainMuscle(e, musclesOf(e.name)) === muscle)
                    .toSorted((a, b) => byName(a.name, b.name))
                  return (
                    <section key={muscle} aria-label={t(`fitness.muscle.${muscle}`)}>
                      <h3 className="mb-1.5 text-sm font-medium">
                        {t(`fitness.muscle.${muscle}`)}{' '}
                        <span className="font-normal text-muted">{ofMuscle.length}</span>
                      </h3>
                      {ofMuscle.length > 0 ? (
                        <ul className="space-y-1.5">{ofMuscle.map((e) => row(e.name, e))}</ul>
                      ) : (
                        <p className="text-sm text-muted">{t('fitness.noneForMuscle')}</p>
                      )}
                    </section>
                  )
                })}
              </div>
            </Card>
          ))}
          {elsewhere.length > 0 && (
            <Card title={t('fitness.onlyInPrograms')} icon={Dumbbell}>
              <p className="mb-3 text-sm text-muted">{t('fitness.onlyInProgramsHint')}</p>
              <ul className="space-y-1.5">{elsewhere.map((name) => row(name))}</ul>
            </Card>
          )}
        </div>
      )}
      {removed && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-30 flex max-w-[90vw] -translate-x-1/2 items-center gap-4 rounded-2xl bg-ink py-2.5 pr-3 pl-5 text-sm text-white shadow-xl"
        >
          <span className="min-w-0 break-words">
            {t('fitness.exerciseRemoved', { name: show(removed.name) })}
          </span>
          <Button
            variant="secondary"
            className="shrink-0 !px-3 !py-1"
            disabled={save.isPending}
            onClick={() => putBack(removed)}
          >
            {t('fitness.putBack')}
          </Button>
        </div>
      )}
      {creating && <ExerciseForm onClose={() => setCreating(false)} />}
    </div>
  )
}
