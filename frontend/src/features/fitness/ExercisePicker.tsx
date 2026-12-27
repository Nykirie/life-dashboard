import { Check, Plus } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Chip } from '@/components/ui/Chip'
import { ExerciseThumb } from './ExerciseThumb'
import type { Exercise } from './api'
import { useExerciseMuscles, useNames } from './hooks'
import { GROUPS, GROUP_NAMES, mainMuscle, musclesOfExercise } from './muscles'
import type { Group } from './muscles'
import { useSetsText } from './useSetsText'

interface Props {
  exercises: Exercise[]
  isPicked: (name: string) => boolean
  onPick: (exercise: Exercise) => void
}

/** The user's own list by muscle; a tap puts the exercise in the training. */
export function ExercisePicker({ exercises, isPicked, onPick }: Props) {
  const { t } = useTranslation()
  const { show } = useNames()
  const { data: chosen = [] } = useExerciseMuscles()
  const setsText = useSetsText()
  const [group, setGroup] = useState<Group>('push')
  const all = exercises.map((exercise) => {
    const muscles = musclesOfExercise(exercise.name, chosen)
    return { exercise, muscles, main: mainMuscle(exercise, muscles) }
  })
  return (
    <div className="space-y-3 rounded-xl border border-line p-3">
      <div className="flex flex-wrap gap-1.5">
        {GROUP_NAMES.map((g) => (
          <Chip key={g} on={g === group} onClick={() => setGroup(g)}>
            {t(`fitness.group.${g}`)}
          </Chip>
        ))}
      </div>
      {GROUPS[group].map((muscle) => {
        const ofMuscle = all.filter(({ main }) => main === muscle)
        return (
          ofMuscle.length > 0 && (
            <section key={muscle}>
              <h4 className="mb-1 text-xs font-medium text-muted">
                {t(`fitness.muscle.${muscle}`)}
              </h4>
              <ul className="space-y-1.5">
                {ofMuscle.map(({ exercise, muscles }) => {
                  const picked = isPicked(exercise.name)
                  const Icon = picked ? Check : Plus
                  return (
                    <li key={exercise.id}>
                      <button
                        type="button"
                        disabled={picked}
                        onClick={() => onPick(exercise)}
                        className="flex w-full items-center gap-3 rounded-xl border border-line p-1.5 pl-3 text-left enabled:hover:bg-soft/60 focus-visible:outline-2 focus-visible:outline-accent disabled:bg-sage-soft"
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm break-words">{show(exercise.name)}</span>
                          <span className="block text-xs text-muted">{setsText(exercise)}</span>
                        </span>
                        <ExerciseThumb muscles={muscles} main={muscle} />
                        <Icon size={16} className="mr-1 shrink-0 text-accent" aria-hidden />
                      </button>
                    </li>
                  )
                })}
              </ul>
            </section>
          )
        )
      })}
    </div>
  )
}
