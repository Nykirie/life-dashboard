import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { HabitCheck, HabitName } from './HabitCheck'
import { useHabitMutations, useToggleHabit } from './hooks'
import type { HabitToday } from './types'

/** Shown while there is no habit yet: one tap adds the five starter habits. */
export function HabitStarterPrompt() {
  const { t } = useTranslation()
  const { createStarters } = useHabitMutations()
  return (
    <div className="space-y-3 rounded-xl border border-dashed border-line p-5 text-center text-sm">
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
export function HabitChecklist({
  habits,
  date,
  readOnly,
}: {
  habits: HabitToday[]
  date: string
  readOnly?: boolean
}) {
  const toggle = useToggleHabit()

  if (habits.length === 0) return <HabitStarterPrompt />
  return (
    <div className="space-y-2">
      <ul className="space-y-1.5">
        {habits.map((item) => (
          <li key={item.habit.id}>
            <HabitCheck
              item={item}
              readOnly={readOnly}
              onToggle={() => toggle.mutate({ id: item.habit.id, date, done: !item.done })}
              className={`rounded-xl px-3 py-2.5 transition-colors ${item.done ? 'bg-soft' : readOnly ? '' : 'hover:bg-wash'}`}
            >
              <span aria-hidden className="text-xl">
                {item.habit.icon}
              </span>
              <HabitName item={item} />
            </HabitCheck>
          </li>
        ))}
      </ul>
      <ErrorNote error={toggle.error} />
    </div>
  )
}
