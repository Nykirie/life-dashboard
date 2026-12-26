import { Check, Flame } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { useHabitMutations, useToggleHabit } from './hooks'
import { habitLabel } from './labels'
import type { HabitToday } from './types'

/** Shown while there is no habit yet: one tap adds the five starter habits. */
export function HabitStarterPrompt() {
  const { t } = useTranslation()
  const { createStarters } = useHabitMutations()
  return (
    <div className="space-y-3 rounded-xl border border-dashed border-sand-200 p-5 text-center text-sm">
      <p>{t('habits.empty')}</p>
      <Button disabled={createStarters.isPending} onClick={() => createStarters.mutate()}>
        {t('habits.addStarters')}
      </Button>
      <p>
        <Link to="/habits/manage" className="underline">
          {t('habits.createOwn')}
        </Link>
      </p>
      <ErrorNote error={createStarters.error} />
    </div>
  )
}

/** The day's habits; the whole row is the checkbox so one tap is enough. */
export function HabitChecklist({ habits, date }: { habits: HabitToday[]; date: string }) {
  const { t } = useTranslation()
  const toggle = useToggleHabit()

  if (habits.length === 0) return <HabitStarterPrompt />
  return (
    <div className="space-y-2">
      <ul className="space-y-1.5">
        {habits.map(({ habit, done, currentStreak, weekCount }) => (
          <li key={habit.id}>
            <label
              className={`flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 transition-colors has-focus-visible:outline-2 has-focus-visible:outline-brown-600 ${done ? 'bg-sand-100' : 'hover:bg-sand-50'}`}
            >
              <input
                type="checkbox"
                className="sr-only"
                checked={done}
                aria-label={habitLabel(t, habit)}
                onChange={() => toggle.mutate({ id: habit.id, date, done: !done })}
              />
              <span aria-hidden className="text-xl">
                {habit.icon}
              </span>
              <span className="min-w-0 flex-1 truncate">{habitLabel(t, habit)}</span>
              {weekCount !== null && (
                <span className="text-xs text-brown-600">
                  {t('habits.weekCount', { done: weekCount, target: habit.weeklyTarget })}
                </span>
              )}
              {currentStreak > 0 && (
                <span
                  className="flex items-center gap-0.5 text-sm tabular-nums text-brown-600"
                  title={t('habits.currentStreak')}
                >
                  <Flame size={15} aria-hidden />
                  {currentStreak}
                </span>
              )}
              <span
                aria-hidden
                className={`flex size-7 shrink-0 items-center justify-center rounded-full border-2 text-white ${done ? '' : 'border-sand-200'}`}
                style={
                  done ? { backgroundColor: habit.color, borderColor: habit.color } : undefined
                }
              >
                {done && <Check size={16} strokeWidth={3} />}
              </span>
            </label>
          </li>
        ))}
      </ul>
      <ErrorNote error={toggle.error} />
    </div>
  )
}
