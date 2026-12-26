import {
  Angry,
  BatteryFull,
  BatteryLow,
  BatteryMedium,
  BatteryWarning,
  Frown,
  Laugh,
  Meh,
  Smile,
  Zap,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { RATINGS, SCALES } from './api'
import type { Ratings, Scale } from './api'
import { useSaveMood } from './hooks'

/** From 1 to 5. */
const ICONS: Record<Scale, LucideIcon[]> = {
  mood: [Angry, Frown, Meh, Smile, Laugh],
  energy: [BatteryWarning, BatteryLow, BatteryMedium, BatteryFull, Zap],
}

/** One tap rates the day; tapping the same choice again clears it. */
export function MoodPicker({ date, value }: { date: string; value: Ratings | null }) {
  const { t } = useTranslation()
  const save = useSaveMood()
  const ratings: Ratings = { mood: value?.mood ?? null, energy: value?.energy ?? null }

  return (
    <div className="space-y-4">
      {SCALES.map((scale) => {
        const chosen = ratings[scale]
        return (
          <div key={scale} role="group" aria-label={t(`mood.${scale}.name`)}>
            <div className="mb-1.5 flex justify-between text-sm">
              <span className="font-medium">{t(`mood.${scale}.name`)}</span>
              <span className="text-brown-600">
                {chosen ? t(`mood.${scale}.${chosen}`) : t('mood.notRated')}
              </span>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {RATINGS.map((rating) => {
                const Icon = ICONS[scale][rating - 1]
                const on = chosen === rating
                const label = t(`mood.${scale}.${rating}`)
                return (
                  <button
                    key={rating}
                    type="button"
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
                    className={`flex justify-center rounded-xl border py-2.5 focus-visible:outline-2 focus-visible:outline-brown-600 ${
                      on
                        ? 'border-brown-600 bg-brown-600 text-white'
                        : 'border-sand-200 hover:bg-sand-100'
                    }`}
                  >
                    <Icon size={22} aria-hidden />
                  </button>
                )
              })}
            </div>
          </div>
        )
      })}
      <ErrorNote error={save.error} />
    </div>
  )
}
