import { Check, Lightbulb } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ErrorNote } from '@/components/ui/ErrorNote'
import type { TrainingItem } from './api'
import { useNames, useSaveTrainingDay } from './hooks'
import { longestWaiting, muscleStates } from './muscles'
import type { Knowledge } from './muscles'
import { offeredOn, plannedOn } from './schedule'
import type { Schedule } from './schedule'
import { programFromNext } from './suggest'
import { useDaysAgo } from './useDaysAgo'

interface Props {
  today: string
  schedule: Schedule
  knowledge: Knowledge
  /** False when none is saved; they may also all be off. */
  hasPrograms: boolean
}

/** Which training day of the program is for the muscles that have waited the longest (BR-FIT-9). */
export function NextGymCard({ today, schedule, knowledge, hasPrograms }: Props) {
  const { t } = useTranslation()
  const daysAgo = useDaysAgo()
  const { show } = useNames()
  const save = useSaveTrainingDay()
  const { chosen, workouts } = knowledge
  const next = longestWaiting(
    programFromNext(schedule.plans, workouts),
    muscleStates(knowledge, today, today),
    chosen,
  )
  const inGymToday = workouts.some((w) => w.date === today && w.kind === 'GYM')
  const going = plannedOn(schedule, today)
  const picked = next && going.some((g) => g.kind === 'GYM' && g.title === next.plan.name)
  const pick = (title: string) => {
    const gym = offeredOn(schedule.slots, going, today).find((item) => item.kind === 'GYM')
    const item: TrainingItem = { kind: 'GYM', title, startTime: gym?.startTime ?? null }
    save.mutate({ date: today, items: [...going.filter((g) => g.kind !== 'GYM'), item] })
  }

  return (
    <Card title={t('fitness.nextGym')} icon={Lightbulb}>
      {next ? (
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
          <div className="min-w-0 flex-1 basis-56">
            <p className="break-words font-medium">{show(next.plan.name)}</p>
            {workouts.length > 0 && next.muscles.length > 0 && (
              <p className="mt-0.5 text-sm text-muted">
                {t('fitness.waiting', {
                  muscles: next.muscles
                    .slice(0, 2)
                    .map(
                      ({ muscle, last, days }) =>
                        `${t(`fitness.muscle.${muscle}`).toLocaleLowerCase()} (${last ? daysAgo(days) : t('fitness.longAgo')})`,
                    )
                    .join(', '),
                })}
              </p>
            )}
          </div>
          {!inGymToday &&
            (picked ? (
              <span className="flex items-center gap-1.5 py-2 text-sm">
                <Check size={16} className="text-accent" aria-hidden /> {t('fitness.pickedToday')}
              </span>
            ) : (
              <Button disabled={save.isPending} onClick={() => pick(next.plan.name)}>
                {t('fitness.pickToday')}
              </Button>
            ))}
        </div>
      ) : (
        <p className="text-sm">
          {t(hasPrograms ? 'fitness.programsOff' : 'fitness.noPrograms')}{' '}
          <Link to="/settings/programs" className="underline">
            {t(hasPrograms ? 'fitness.openPrograms' : 'fitness.newProgram')}
          </Link>
        </p>
      )}
      <ErrorNote error={save.error} />
    </Card>
  )
}
