import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Drawer } from '@/components/ui/Drawer'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { Field, Input, Select, Textarea } from '@/components/ui/Field'
import { FormActions } from '@/components/ui/FormActions'
import { MuscleChips } from './MuscleChips'
import { EQUIPMENT } from './api'
import type { Equipment, Muscle } from './api'
import { useExerciseMutations } from './hooks'
import { GROUPS, GROUP_NAMES } from './muscles'
import { languageOf, otherLanguage } from './names'

/** A new exercise for the user's own list. */
export function ExerciseForm({ onClose }: { onClose: () => void }) {
  const { t, i18n } = useTranslation()
  const { save } = useExerciseMutations()
  const [name, setName] = useState('')
  const [translation, setTranslation] = useState('')
  const [main, setMain] = useState<Muscle | ''>('')
  const [others, setOthers] = useState<Muscle[]>([])
  const [equipment, setEquipment] = useState<Equipment>('DUMBBELL')
  const [sets, setSets] = useState('3')
  const [reps, setReps] = useState('12')
  const [timed, setTimed] = useState(false)
  const [howTo, setHowTo] = useState('')

  // Before anything is typed, the name is expected in the language of the page.
  const second = name.trim() ? otherLanguage(name) : i18n.language === 'bg' ? 'en' : 'bg'

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!main) return
    const text = howTo.trim() || null
    const english = languageOf(howTo) === 'en'
    const input = {
      name,
      translation: translation.trim() || null,
      muscles: [main, ...others.filter((m) => m !== main)],
      equipment,
      sets: Number(sets),
      reps: Number(reps),
      unit: timed ? ('SECONDS' as const) : ('REPS' as const),
      howTo: english ? null : text,
      howToEn: english ? text : null,
    }
    save.mutate({ input }, { onSuccess: onClose })
  }

  return (
    <Drawer title={t('fitness.newExercise')} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <Field label={t('fitness.planName')}>
          {(p) => (
            <Input
              {...p}
              autoFocus
              required
              pattern=".*\S.*"
              maxLength={120}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          )}
        </Field>
        <Field label={t(`fitness.nameIn.${second}`)} hint={t('fitness.optional')}>
          {(p) => (
            <Input
              {...p}
              maxLength={120}
              value={translation}
              onChange={(e) => setTranslation(e.target.value)}
            />
          )}
        </Field>
        <Field label={t('fitness.mainMuscle')}>
          {(p) => (
            <Select
              {...p}
              required
              value={main}
              onChange={(e) => setMain(e.target.value as Muscle | '')}
            >
              <option value="">{t('fitness.chooseMuscle')}</option>
              {GROUP_NAMES.map((group) => (
                <optgroup key={group} label={t(`fitness.group.${group}`)}>
                  {GROUPS[group].map((muscle) => (
                    <option key={muscle} value={muscle}>
                      {t(`fitness.muscle.${muscle}`)}
                    </option>
                  ))}
                </optgroup>
              ))}
            </Select>
          )}
        </Field>
        <details>
          <summary className="cursor-pointer text-sm">{t('fitness.otherMuscles')}</summary>
          <div className="mt-3">
            <MuscleChips value={others} onChange={setOthers} />
          </div>
        </details>
        <Field label={t('fitness.equipmentLabel')}>
          {(p) => (
            <Select
              {...p}
              value={equipment}
              onChange={(e) => setEquipment(e.target.value as Equipment)}
            >
              {EQUIPMENT.map((x) => (
                <option key={x} value={x}>
                  {t(`fitness.equipment.${x}`)}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t('fitness.sets')}>
            {(p) => (
              <Input
                {...p}
                type="number"
                required
                min={1}
                max={50}
                value={sets}
                onChange={(e) => setSets(e.target.value)}
              />
            )}
          </Field>
          <Field label={t(timed ? 'fitness.seconds' : 'fitness.reps')}>
            {(p) => (
              <Input
                {...p}
                type="number"
                required
                min={1}
                max={1000}
                value={reps}
                onChange={(e) => setReps(e.target.value)}
              />
            )}
          </Field>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            className="size-4 accent-accent"
            checked={timed}
            onChange={(e) => setTimed(e.target.checked)}
          />
          {t('fitness.timed')}
        </label>
        <Field label={t('fitness.howTo')} hint={t('fitness.optional')}>
          {(p) => (
            <Textarea
              {...p}
              rows={3}
              maxLength={1000}
              value={howTo}
              onChange={(e) => setHowTo(e.target.value)}
            />
          )}
        </Field>
        <ErrorNote error={save.error} />
        <FormActions save={t('save.exercise')} busy={save.isPending} onCancel={onClose} />
      </form>
    </Drawer>
  )
}
