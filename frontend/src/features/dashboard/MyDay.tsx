import { HeartPulse } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Card } from '@/components/ui/Card'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { SleepRow, StretchRow, WaterRow } from '@/features/body/BodyTracker'
import { emptyDay } from '@/features/body/api'
import { ChallengeToday } from '@/features/challenges/ChallengeToday'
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

/** Everything to tick today in one list: the body, the other habits and the challenge. */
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
        <HabitCheck
          item={item}
          onToggle={() => onToggle(item)}
          className="self-start rounded-full"
        />
      )
    )
  }
  const day = data.body ?? emptyDay(date)

  return (
    <Card
      title={t('dashboard.myDay')}
      icon={HeartPulse}
      className="flex flex-col"
      action={
        has('habits') && (
          <Link to="/habits" className="shrink-0 text-sm text-muted hover:underline">
            {t('dashboard.openHabits')}
          </Link>
        )
      }
    >
      <div className="flex flex-1 flex-col justify-between gap-4">
        {body && (
          <>
            <WaterRow day={day} end={check('WATER')} short />
            <SleepRow day={day} end={check('SLEEP')} />
            <WorkoutRow today={date} end={check('WORKOUT')} />
            <StretchRow day={day} end={check('STRETCH')} />
          </>
        )}
        {has('habits') && habits.length === 0 && <HabitStarterPrompt />}
        {others.map((item) => (
          <HabitCheck
            key={item.habit.id}
            item={item}
            onToggle={() => onToggle(item)}
            className="rounded-xl text-sm"
          >
            <span aria-hidden className="w-7 shrink-0 text-center text-xl leading-none">
              {item.habit.icon}
            </span>
            <HabitName item={item} />
          </HabitCheck>
        ))}
        <ErrorNote error={toggle.error} />
        {has('challenges') &&
          data.challenges.map((challenge) => (
            <ChallengeToday
              key={challenge.id}
              challenge={challenge}
              today={date}
              listedKeys={habits.flatMap((h) => h.habit.systemKey ?? [])}
            />
          ))}
      </div>
    </Card>
  )
}
