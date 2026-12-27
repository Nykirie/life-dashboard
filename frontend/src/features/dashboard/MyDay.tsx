import { HeartPulse } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Card } from '@/components/ui/Card'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { SleepRow, StretchRow, WaterRow } from '@/features/body/BodyTracker'
import { emptyDay } from '@/features/body/api'
import { WorkoutRow } from '@/features/fitness/WorkoutRow'
import { HabitCheck, HabitName } from '@/features/habits/HabitCheck'
import { HabitStarterPrompt } from '@/features/habits/HabitChecklist'
import { useToggleHabit } from '@/features/habits/hooks'
import type { HabitToday } from '@/features/habits/types'
import type { Dashboard } from './types'

/** Habits that have a row of their own with an amount. */
const BODY_KEYS = ['WATER', 'SLEEP', 'WORKOUT', 'STRETCH']

interface Props {
  data: Dashboard
  has: (module: string) => boolean
}

/** Everything to tick today in one list: the body and the other habits. */
export function MyDay({ data, has }: Props) {
  const { t } = useTranslation()
  const toggle = useToggleHabit()
  const { date } = data
  const habits = has('habits') ? data.habits : []
  const body = has('fitness')
  const others = body ? habits.filter((h) => !BODY_KEYS.includes(h.habit.systemKey ?? '')) : habits
  const onToggle = ({ habit, done }: HabitToday) =>
    toggle.mutate({ id: habit.id, date, done: !done })
  const check = (key: string) => {
    const item = habits.find((h) => h.habit.systemKey === key)
    return (
      item && (
        // Easier to tap than the circle looks.
        <HabitCheck
          item={item}
          onToggle={() => onToggle(item)}
          className="rounded-full after:absolute after:-inset-2"
        />
      )
    )
  }
  const day = data.body ?? emptyDay(date)

  return (
    <Card
      title={t('dashboard.myDay')}
      icon={HeartPulse}
      action={
        has('habits') && (
          <Link to="/habits" className="shrink-0 text-sm text-muted hover:underline">
            {t('dashboard.openHabits')}
          </Link>
        )
      }
    >
      <div className="-my-2.5 divide-y divide-line *:py-2.5">
        {body && (
          <>
            <div>
              <WaterRow day={day} end={check('WATER')} />
            </div>
            <div>
              <SleepRow day={day} end={check('SLEEP')} />
            </div>
            <div>
              <WorkoutRow today={date} end={check('WORKOUT')} />
            </div>
            <div>
              <StretchRow day={day} end={check('STRETCH')} />
            </div>
          </>
        )}
        {has('habits') && habits.length === 0 && (
          <div>
            <HabitStarterPrompt />
          </div>
        )}
        {others.map((item) => (
          <div key={item.habit.id}>
            <HabitCheck item={item} onToggle={() => onToggle(item)} className="rounded-xl text-sm">
              <span aria-hidden className="w-7 shrink-0 text-center text-xl leading-none">
                {item.habit.icon}
              </span>
              <HabitName item={item} />
            </HabitCheck>
          </div>
        ))}
      </div>
      <ErrorNote error={toggle.error} />
    </Card>
  )
}
