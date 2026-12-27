import { PersonStanding } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Chip } from '@/components/ui/Chip'
import type { WeekStart } from '@/features/auth/api'
import { formatDay, shiftDate, weekStartOf } from '@/features/tasks/dates'
import { useDateLocale } from '@/lib/useDateLocale'
import { BodyMap } from './BodyMap'
import { MoreExercises } from './MoreExercises'
import { useNames } from './hooks'
import { GROUPS, GROUP_NAMES, muscleStates } from './muscles'
import type { Knowledge, Level } from './muscles'
import { STRETCH_ONLY, isMuscle } from './stretches'
import type { Zone } from './stretches'
import { useDaysAgo } from './useDaysAgo'

const PERIODS = ['week', 'month'] as const
const LEVELS: Level[] = [0, 1, 2, 3]
const LEVEL_BG: Record<Level, string> = {
  0: 'bg-idle',
  1: 'bg-heat-1',
  2: 'bg-heat-2',
  3: 'bg-heat-4',
}

interface Props {
  today: string
  weekStart: WeekStart
  knowledge: Knowledge
}

/** The body with the trained muscles coloured, the more the darker (BR-FIT-8). */
export function BodyCard({ today, weekStart, knowledge }: Props) {
  const { t } = useTranslation()
  const locale = useDateLocale()
  const { show } = useNames()
  const daysAgo = useDaysAgo()
  const [period, setPeriod] = useState<(typeof PERIODS)[number]>('week')
  const [picked, setPicked] = useState<Zone | null>(null)
  const [more, setMore] = useState(false)

  const from = period === 'week' ? weekStartOf(today, weekStart) : shiftDate('day', today, -29)
  const states = muscleStates(knowledge, from, today)
  const levels = new Map(states.map((s): [Zone, Level] => [s.muscle, s.level]))
  // At first the one that has waited the longest.
  const zone = picked ?? states.toSorted((a, b) => b.days - a.days)[0].muscle
  const last = states.find((s) => s.muscle === zone)?.last
  return (
    <Card
      title={t('fitness.trained')}
      icon={PersonStanding}
      className="flex flex-col"
      action={
        <Button
          variant="secondary"
          className="shrink-0 !px-3 !py-1.5"
          onClick={() => setMore(true)}
        >
          {t('fitness.moreExercises')}
        </Button>
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex gap-1.5">
          {PERIODS.map((p) => (
            <Chip key={p} on={p === period} onClick={() => setPeriod(p)}>
              {t(`fitness.period.${p}`)}
            </Chip>
          ))}
        </div>
        <p className="flex items-center gap-1.5 text-xs text-muted">
          {t('fitness.nothing')}
          {LEVELS.map((level) => (
            <span key={level} className={`size-3.5 rounded ${LEVEL_BG[level]}`} aria-hidden />
          ))}
          {t('fitness.aLot')}
        </p>
      </div>
      <div className="mt-4 flex flex-1 flex-wrap items-center gap-x-6 gap-y-4">
        <div className="mx-auto grid max-w-lg flex-[3_1_16rem] grid-cols-2 gap-4 text-center text-xs text-muted">
          {(['front', 'back'] as const).map((side) => (
            <div key={side} className="space-y-1">
              <BodyMap
                side={side}
                levels={levels}
                withStretchOnly
                selected={zone}
                onSelect={setPicked}
              />
              {t(`fitness.side.${side}`)}
            </div>
          ))}
        </div>
        <div className="flex-[2_1_17rem] space-y-2 text-sm">
          {GROUP_NAMES.map((group) => (
            <section key={group} aria-label={t(`fitness.group.${group}`)}>
              <h3 className="px-2 text-xs font-medium text-muted">{t(`fitness.group.${group}`)}</h3>
              <ul>
                {states
                  .filter((s) => GROUPS[group].some((m) => m === s.muscle))
                  .map(({ muscle, level, last, days }) => (
                    <li key={muscle}>
                      <button
                        type="button"
                        aria-pressed={muscle === zone}
                        onClick={() => setPicked(muscle)}
                        className={`flex w-full items-center gap-2 rounded-lg px-2 py-1 text-left focus-visible:outline-2 focus-visible:outline-accent ${muscle === zone ? 'bg-sage-soft' : 'hover:bg-soft'}`}
                      >
                        <span
                          className={`size-3.5 shrink-0 rounded ${LEVEL_BG[level]}`}
                          aria-hidden
                        />
                        <span className="min-w-0 flex-1">{t(`fitness.muscle.${muscle}`)}</span>
                        <span className="shrink-0 text-xs text-muted">
                          {last ? daysAgo(days) : t('fitness.longAgo')}
                        </span>
                      </button>
                    </li>
                  ))}
              </ul>
            </section>
          ))}
          <section aria-label={t('stretching.only')}>
            <h3 className="px-2 text-xs font-medium text-muted">{t('stretching.only')}</h3>
            <ul>
              {STRETCH_ONLY.map((only) => (
                <li key={only}>
                  <button
                    type="button"
                    aria-pressed={only === zone}
                    onClick={() => setPicked(only)}
                    className={`w-full rounded-lg py-1 pr-2 pl-7.5 text-left focus-visible:outline-2 focus-visible:outline-accent ${only === zone ? 'bg-sage-soft' : 'hover:bg-soft'}`}
                  >
                    {t(`fitness.muscle.${only}`)}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
      <p className="mt-4 rounded-xl bg-soft px-3 py-2 text-sm" aria-live="polite">
        <span className="font-medium">{t(`fitness.muscle.${zone}`)}:</span>{' '}
        {!isMuscle(zone)
          ? t('stretching.notTrained')
          : last
            ? t('fitness.lastWith', {
                day: formatDay(last.date, 'd MMMM', locale),
                name: show(last.title),
              })
            : t('fitness.notLately')}
      </p>
      {more && (
        <MoreExercises
          zone={zone}
          period={period}
          workouts={knowledge.workouts.filter((w) => w.date >= from)}
          chosen={knowledge.chosen}
          onClose={() => setMore(false)}
        />
      )}
    </Card>
  )
}
