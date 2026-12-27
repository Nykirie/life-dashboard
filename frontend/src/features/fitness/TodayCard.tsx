import { Check, MapPin, Moon, Play, Plus } from 'lucide-react'
import { useState } from 'react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ErrorNote } from '@/components/ui/ErrorNote'
import type { WeekStart } from '@/features/auth/api'
import { formatDay } from '@/features/tasks/dates'
import { useDateLocale } from '@/lib/useDateLocale'
import { KindIcon } from './KindIcon'
import { LogWorkout } from './LogWorkout'
import { NewProgram } from './NewProgram'
import { PlanPicker } from './PlanPicker'
import { StretchToday } from './StretchToday'
import type { ExerciseProgress, Plan, Program, TrainingItem, Workout } from './api'
import { useExercises, useNames, useSaveTrainingDay } from './hooks'
import type { Knowledge } from './muscles'
import { doneAs, itemName, offeredOn, plannedOn, sameItem } from './schedule'
import type { Schedule } from './schedule'
import { knownExercises, nextPlan } from './suggest'
import { useWorkoutText } from './useWorkoutText'

interface Props {
  today: string
  weekStart: WeekStart
  schedule: Schedule
  programs: Program[]
  progress: ExerciseProgress[]
  /** The latest first. */
  workouts: Workout[]
  knowledge: Knowledge
}

interface TileProps {
  on: boolean
  disabled: boolean
  icon: ReactNode
  name: string
  note: string
  onClick: () => void
}

function Tile({ on, disabled, icon, name, note, onClick }: TileProps) {
  return (
    <button
      type="button"
      aria-pressed={on}
      disabled={disabled}
      onClick={onClick}
      className={`flex min-w-32 max-w-56 items-center gap-2.5 rounded-xl border px-3.5 py-2 text-left text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
        on ? 'border-accent bg-accent text-white' : 'border-line bg-white hover:bg-soft'
      }`}
    >
      {icon}
      <span className="min-w-0">
        <span className="block break-words font-medium">{name}</span>
        <span className={`block text-xs tabular-nums ${on ? '' : 'text-muted'}`}>{note}</span>
      </span>
    </button>
  )
}

/** Where am I going today: the usual options of the weekday, one tap to choose and one to log. */
export function TodayCard({
  today,
  weekStart,
  schedule,
  programs,
  progress,
  workouts,
  knowledge,
}: Props) {
  const { t } = useTranslation()
  const locale = useDateLocale()
  const workoutText = useWorkoutText()
  const { show } = useNames()
  const save = useSaveTrainingDay()
  const { data: exercises } = useExercises()
  const [logging, setLogging] = useState<{ item?: TrainingItem } | null>(null)
  const [picked, setPicked] = useState<{ item: TrainingItem; plan: Plan | null } | null>(null)
  const [creating, setCreating] = useState<TrainingItem | null>(null)

  const { plans } = schedule
  const going = plannedOn(schedule, today)
  const resting = going.length === 0 && schedule.days.some((day) => day.date === today)
  const ofDay = workouts.filter((w) => w.date === today)
  const offered = offeredOn(schedule.slots, going, today)
  const isGoing = (item: TrainingItem) => going.some((g) => sameItem(g, item))
  const choose = (items: TrainingItem[]) =>
    save.mutate({ date: today, items: offered.filter((o) => items.some((i) => sameItem(i, o))) })
  const toggle = (item: TrainingItem) =>
    choose(isGoing(item) ? going.filter((g) => !sameItem(g, item)) : [...going, item])
  const planFor = (item: TrainingItem) =>
    picked && sameItem(picked.item, item)
      ? picked.plan
      : (plans.find((p) => p.name === item.title) ?? nextPlan(plans, workouts) ?? null)

  return (
    <Card
      title={t('fitness.whereToday', { day: formatDay(today, 'EEEE', locale) })}
      icon={MapPin}
      action={
        <div className="flex shrink-0 flex-wrap justify-end gap-2">
          <StretchToday today={today} knowledge={knowledge} />
          <Button
            variant="secondary"
            className="shrink-0 !px-3 !py-1.5"
            onClick={() => setLogging({})}
          >
            {t('fitness.other')}
          </Button>
        </div>
      }
    >
      <div className="flex flex-wrap gap-2">
        {offered.map((item, i) => (
          <Tile
            key={i}
            on={isGoing(item)}
            disabled={save.isPending}
            icon={<KindIcon kind={item.kind} size={20} />}
            name={itemName(t, item, show)}
            note={item.startTime ?? t('fitness.anyTime')}
            onClick={() => toggle(item)}
          />
        ))}
        <Tile
          on={resting}
          disabled={save.isPending || resting}
          icon={<Moon size={20} strokeWidth={1.75} className="shrink-0" aria-hidden />}
          name={t('fitness.rest')}
          note={t('fitness.notToday')}
          onClick={() => choose([])}
        />
      </div>
      <ErrorNote error={save.error} />
      {going.length === 0 ? (
        <p className="mt-4 text-sm">{t(resting ? 'fitness.restDay' : 'fitness.chooseToday')}</p>
      ) : (
        <ul className="mt-4 divide-y divide-line border-t border-line">
          {going.map((item, i) => {
            const done = doneAs(item, ofDay)
            const name = itemName(t, item, show)
            return (
              <li key={i} className="flex min-h-14 flex-wrap items-center gap-x-3 gap-y-2 py-2">
                <span className="min-w-32">
                  <span className="font-medium">{name}</span>{' '}
                  <span className="text-sm tabular-nums text-muted">{item.startTime}</span>
                </span>
                {done ? (
                  <span className="flex min-w-0 flex-1 items-center gap-1.5 text-sm">
                    <Check size={16} className="shrink-0 text-accent" aria-hidden />
                    {workoutText(done)}
                  </span>
                ) : (
                  <>
                    <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                      {item.kind === 'GYM' && (
                        <>
                          <div className="w-72 max-w-full">
                            <PlanPicker
                              programs={programs}
                              plans={plans}
                              value={planFor(item)?.id ?? null}
                              onChange={(plan) => setPicked({ item, plan })}
                            />
                          </div>
                          <Button
                            variant="secondary"
                            className="inline-flex items-center gap-1 !px-3"
                            onClick={() => setCreating(item)}
                          >
                            <Plus size={16} aria-hidden /> {t('fitness.newProgram')}
                          </Button>
                        </>
                      )}
                    </div>
                    <Button
                      className="inline-flex items-center gap-1.5"
                      aria-label={t('fitness.logNamed', { name })}
                      onClick={() => setLogging({ item })}
                    >
                      <Play size={16} aria-hidden /> {t('fitness.log')}
                    </Button>
                  </>
                )}
              </li>
            )
          })}
        </ul>
      )}
      {logging && (
        <LogWorkout
          today={today}
          item={logging.item}
          plan={logging.item?.kind === 'GYM' ? planFor(logging.item) : undefined}
          onClose={() => setLogging(null)}
        />
      )}
      {creating && (
        <NewProgram
          weekStart={weekStart}
          knownNames={knownExercises(plans, progress, exercises)}
          onClose={() => setCreating(null)}
          onSaved={(plan) => {
            setPicked({ item: creating, plan })
            setCreating(null)
          }}
        />
      )}
    </Card>
  )
}
