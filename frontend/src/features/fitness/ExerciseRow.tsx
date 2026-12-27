import { ChevronDown, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Field, Input } from '@/components/ui/Field'
import { IconButton } from '@/components/ui/IconButton'
import { BodyMap } from './BodyMap'
import { MuscleChips } from './MuscleChips'
import { ExerciseThumb } from './ExerciseThumb'
import type { Exercise, Muscle, TrainingName } from './api'
import { otherLanguage } from './names'
import { isFullBody, toggleMuscle } from './muscles'
import type { Level } from './muscles'
import { isMuscle } from './stretches'
import { useSetsText } from './useSetsText'

interface Props {
  /** As it is written in the programs and workouts. */
  name: string
  /** In the language of the page. */
  shown: string
  translation: string
  muscles: Muscle[]
  /** Absent for one that is only in a program. */
  exercise?: Exercise
  open: boolean
  onToggle: () => void
  onMuscles: (muscles: Muscle[]) => void
  onTranslation: (input: TrainingName) => void
  onRemove?: () => void
}

/** An exercise with a small picture of what it trains; opened, the muscles are picked on the body. */
export function ExerciseRow({
  name,
  shown,
  translation,
  muscles,
  exercise,
  open,
  onToggle,
  onMuscles,
  onTranslation,
  onRemove,
}: Props) {
  const { t, i18n } = useTranslation()
  const setsText = useSetsText()
  const howTo = i18n.language === 'bg' ? exercise?.howTo : (exercise?.howToEn ?? exercise?.howTo)
  const levels = new Map(muscles.map((m): [Muscle, Level] => [m, 3]))
  return (
    <li className={`rounded-2xl border ${open ? 'border-sage' : 'border-line'}`}>
      <div className="flex items-center">
        <button
          type="button"
          aria-expanded={open}
          onClick={onToggle}
          className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl p-2 pl-3 text-left hover:bg-soft/60 focus-visible:outline-2 focus-visible:outline-accent"
        >
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-medium break-words">{shown}</span>
            <span className="block text-xs text-muted">
              {isFullBody(muscles)
                ? t('fitness.fullBody')
                : muscles.map((m) => t(`fitness.muscle.${m}`)).join(', ') || t('fitness.noMuscles')}
            </span>
          </span>
          {!open && <ExerciseThumb muscles={muscles} main={exercise?.mainMuscle} />}
          <ChevronDown
            size={16}
            className={`shrink-0 text-muted ${open ? 'rotate-180' : ''}`}
            aria-hidden
          />
        </button>
        {onRemove && (
          <span className="px-1">
            <IconButton
              icon={Trash2}
              label={t('fitness.deleteNamed', { name: shown })}
              onClick={onRemove}
            />
          </span>
        )}
      </div>
      {open && (
        <div className="space-y-4 px-3 pt-1 pb-3">
          {exercise && (
            <div className="space-y-1 text-sm">
              {howTo && <p className="break-words">{howTo}</p>}
              <p className="text-muted">
                {t(`fitness.equipment.${exercise.equipment}`)} · {setsText(exercise)}
              </p>
            </div>
          )}
          <div className="mx-auto grid max-w-64 grid-cols-2 gap-4">
            {(['front', 'back'] as const).map((side) => (
              <BodyMap
                key={side}
                side={side}
                levels={levels}
                onSelect={(muscle) => isMuscle(muscle) && onMuscles(toggleMuscle(muscles, muscle))}
              />
            ))}
          </div>
          <MuscleChips value={muscles} onChange={onMuscles} />
          <Field label={t(`fitness.nameIn.${otherLanguage(name)}`)} hint={t('fitness.optional')}>
            {(p) => (
              <Input
                key={translation}
                {...p}
                maxLength={120}
                defaultValue={translation}
                onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
                onBlur={(e) => {
                  const typed = e.target.value.trim()
                  if (typed !== translation) onTranslation({ name, translation: typed })
                }}
              />
            )}
          </Field>
        </div>
      )}
    </li>
  )
}
