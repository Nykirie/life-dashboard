import { useTranslation } from 'react-i18next'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { RATINGS, SCALES } from './api'
import type { Ratings } from './api'
import { useSaveMood } from './hooks'
import { ICONS } from './icons'

interface Props {
  date: string
  value: Ratings | null
  /** One row for each scale, with its name on the left. */
  short?: boolean
  /** Only shows the ratings. */
  readOnly?: boolean
}

/** One tap rates the day; tapping the same choice again clears it. */
export function MoodPicker({ date, value, short, readOnly }: Props) {
  const { t } = useTranslation()
  const save = useSaveMood()
  const ratings: Ratings = { mood: value?.mood ?? null, energy: value?.energy ?? null }

  return (
    <div className={short ? 'space-y-2' : 'space-y-4'}>
      {SCALES.map((scale) => {
        const chosen = ratings[scale]
        return (
          <div
            key={scale}
            role="group"
            aria-label={t(`mood.${scale}.name`)}
            className={short ? 'flex items-center gap-3' : ''}
          >
            <div
              className={
                short
                  ? 'w-24 shrink-0 text-sm leading-tight'
                  : 'mb-1.5 flex justify-between gap-3 text-sm'
              }
            >
              <span className="font-medium">
                {t(`mood.${scale}.name`)}
                {!short && (
                  <span className="ml-2 font-normal text-muted">{t(`mood.${scale}.hint`)}</span>
                )}
              </span>
              <span className={`text-muted ${short ? 'block text-xs' : ''}`}>
                {chosen ? t(`mood.${scale}.${chosen}`) : t('mood.notRated')}
              </span>
            </div>
            <div className={`grid grid-cols-5 ${short ? 'flex-1 gap-1.5' : 'gap-2'}`}>
              {RATINGS.map((rating) => {
                const Icon = ICONS[scale][rating - 1]
                const on = chosen === rating
                const label = t(`mood.${scale}.${rating}`)
                return (
                  <button
                    key={rating}
                    type="button"
                    disabled={readOnly}
                    aria-pressed={on}
                    aria-label={label}
                    title={label}
                    onClick={() =>
                      save.mutate({
                        date,
                        mood: ratings.mood,
                        energy: ratings.energy,
                        [scale]: on ? null : rating,
                      })
                    }
                    className={`flex justify-center rounded-xl border ${short ? 'py-1.5' : 'py-2.5'} focus-visible:outline-2 focus-visible:outline-accent ${
                      on
                        ? 'border-accent bg-accent text-white'
                        : `border-line bg-white ${readOnly ? 'text-muted' : 'hover:bg-soft'}`
                    }`}
                  >
                    <Icon size={short ? 20 : 22} aria-hidden />
                  </button>
                )
              })}
            </div>
            {!short && (
              <div className="mt-1 flex justify-between gap-3 text-xs text-muted" aria-hidden>
                <span>{t(`mood.${scale}.1`)}</span>
                <span>{t(`mood.${scale}.5`)}</span>
              </div>
            )}
          </div>
        )
      })}
      <ErrorNote error={save.error} />
    </div>
  )
}
