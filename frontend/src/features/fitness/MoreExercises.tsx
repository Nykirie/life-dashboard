import { Check } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Chip } from '@/components/ui/Chip'
import { Drawer } from '@/components/ui/Drawer'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { ExerciseThumb } from './ExerciseThumb'
import { StretchItem } from './StretchItem'
import type { ExerciseMuscles, Muscle, Workout } from './api'
import { useExercises, useNames, useStretches } from './hooks'
import { mainMuscle, musclesOfExercise } from './muscles'
import { inList } from './names'
import { isMuscle, zonesOf } from './stretches'
import type { Zone } from './stretches'
import { useSetsText } from './useSetsText'

interface ListProps {
  muscle: Muscle
  period: 'week' | 'month'
  /** Those of the period. */
  workouts: Workout[]
  chosen: ExerciseMuscles[]
}

function Exercises({ muscle, period, workouts, chosen }: ListProps) {
  const { t, i18n } = useTranslation()
  const { show } = useNames()
  const setsText = useSetsText()
  const { data, error } = useExercises()
  const trained = workouts.flatMap((w) => w.exercises)
  const ofMuscle = (data ?? [])
    .map((exercise) => ({
      exercise,
      muscles: musclesOfExercise(exercise.name, chosen),
      done: Boolean(inList(exercise.name, trained)),
    }))
    .filter(({ exercise, muscles }) => mainMuscle(exercise, muscles) === muscle)
    .toSorted(
      (a, b) =>
        Number(b.done) - Number(a.done) ||
        show(a.exercise.name).localeCompare(show(b.exercise.name)),
    )

  return (
    <>
      <ErrorNote error={error} />
      {!data && !error && <p>{t('common.loading')}</p>}
      {data && (
        <p className="text-sm text-muted">
          {t(ofMuscle.length > 0 ? 'fitness.moreHint' : 'fitness.noneForMuscle')}
        </p>
      )}
      <ul className="mt-4 space-y-2">
        {ofMuscle.map(({ exercise, muscles, done }) => {
          const howTo =
            i18n.language === 'bg' ? exercise.howTo : (exercise.howToEn ?? exercise.howTo)
          return (
            <li
              key={exercise.id}
              className={`flex items-start gap-3 rounded-2xl border p-3 text-sm ${done ? 'border-sage-soft bg-sage-soft' : 'border-line'}`}
            >
              <div className="min-w-0 flex-1 break-words">
                <h3 className="font-medium">{show(exercise.name)}</h3>
                <p className="text-xs text-muted">
                  {t(`fitness.equipment.${exercise.equipment}`)} · {setsText(exercise)}
                </p>
                {done && (
                  <p className="mt-1 flex items-center gap-1 text-xs font-medium text-accent">
                    <Check size={14} aria-hidden /> {t(`fitness.doneIn.${period}`)}
                  </p>
                )}
                {howTo && <p className="mt-1.5">{howTo}</p>}
              </div>
              <ExerciseThumb muscles={muscles} main={muscle} />
            </li>
          )
        })}
      </ul>
    </>
  )
}

function Stretches({ zone }: { zone: Zone }) {
  const { t } = useTranslation()
  const { data, error } = useStretches()
  const fitting = (data ?? [])
    .map((stretch) => ({ stretch, zones: zonesOf(stretch) }))
    .filter(({ zones }) => zones.includes(zone))
  return (
    <>
      <ErrorNote error={error} />
      {!data && !error && <p>{t('common.loading')}</p>}
      {data && fitting.length === 0 && (
        <p className="text-sm text-muted">{t('fitness.noneForMuscle')}</p>
      )}
      <ul className="space-y-2">
        {fitting.map(({ stretch, zones }) => (
          <StretchItem key={stretch.id} stretch={stretch} zones={zones} main={zone} />
        ))}
      </ul>
    </>
  )
}

interface Props extends Omit<ListProps, 'muscle'> {
  zone: Zone
  onClose: () => void
}

/** The user's exercises and stretches for one part of the body, with a tick on the exercises done in the period. */
export function MoreExercises({ zone, onClose, ...list }: Props) {
  const { t } = useTranslation()
  const [stretching, setStretching] = useState(false)
  const trained = isMuscle(zone)
  const stretches = stretching || !trained
  return (
    <Drawer title={t('fitness.moreFor', { muscle: t(`fitness.muscle.${zone}`) })} onClose={onClose}>
      {trained && (
        <div className="mb-4 flex gap-1.5">
          <Chip on={!stretches} onClick={() => setStretching(false)}>
            {t('fitness.exercises')}
          </Chip>
          <Chip on={stretches} onClick={() => setStretching(true)}>
            {t('fitness.stretches')}
          </Chip>
        </div>
      )}
      {trained && !stretches ? <Exercises muscle={zone} {...list} /> : <Stretches zone={zone} />}
      <Link
        to={`/settings/exercises${stretches ? '?show=stretches' : ''}`}
        className="mt-5 inline-block rounded text-sm text-accent hover:underline focus-visible:outline-2 focus-visible:outline-accent"
      >
        {t('fitness.editExercises')}
      </Link>
    </Drawer>
  )
}
