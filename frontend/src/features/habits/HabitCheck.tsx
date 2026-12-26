import { Check, Flame } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { habitLabel } from './labels'
import type { HabitToday } from './types'

interface Props {
  item: HabitToday
  onToggle: () => void
  /** Only shows whether it is done. */
  readOnly?: boolean
  className?: string
  /** Shown before the circle; tapping it ticks too. */
  children?: ReactNode
}

/** A round check for a habit of the day. */
export function HabitCheck({ item, onToggle, readOnly, className = '', children }: Props) {
  const { t } = useTranslation()
  return (
    <label
      className={`relative flex ${readOnly ? '' : 'cursor-pointer'} items-center gap-3 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent ${className}`}
    >
      <input
        type="checkbox"
        className="sr-only"
        checked={item.done}
        disabled={readOnly}
        aria-label={habitLabel(t, item.habit)}
        onChange={onToggle}
      />
      {children}
      <span
        aria-hidden
        className={`flex size-4.5 shrink-0 items-center justify-center rounded-full border text-white ${item.done ? 'border-accent bg-accent' : 'border-muted bg-white'}`}
      >
        {item.done && <Check size={12} strokeWidth={3.5} />}
      </span>
    </label>
  )
}

/** The name of a habit with its times this week and its streak. */
export function HabitName({ item: { habit, weekCount, currentStreak } }: { item: HabitToday }) {
  const { t } = useTranslation()
  return (
    <>
      <span className="min-w-0 flex-1 truncate font-medium">{habitLabel(t, habit)}</span>
      {weekCount !== null && (
        <span className="text-xs text-sage">
          {t('habits.weekCount', { done: weekCount, target: habit.weeklyTarget })}
        </span>
      )}
      {currentStreak > 0 && (
        <span
          className="flex items-center gap-0.5 text-sm tabular-nums text-sage"
          title={t('habits.currentStreak')}
        >
          <Flame size={15} aria-hidden />
          {currentStreak}
        </span>
      )}
    </>
  )
}
