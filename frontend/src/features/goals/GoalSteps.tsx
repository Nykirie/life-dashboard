import { CalendarPlus, Pencil, Plus, Repeat, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { IconButton } from '@/components/ui/IconButton'
import type { Goal, GoalStep } from './api'

export interface StepActions {
  onAdd: (group: string | null) => void
  onToggle: (step: GoalStep) => void
  onEdit: (step: GoalStep) => void
  onDelete: (step: GoalStep) => void
  /** Absent when the module is off. */
  onMakeTask?: (step: GoalStep) => void
  onMakeHabit?: (step: GoalStep) => void
}

function groupsOf(steps: GoalStep[]) {
  const groups = new Map<string | null, GoalStep[]>()
  for (const step of steps) {
    groups.set(step.groupTitle, [...(groups.get(step.groupTitle) ?? []), step])
  }
  return [...groups]
}

function StepRow({ step, actions }: { step: GoalStep; actions: StepActions }) {
  const { t } = useTranslation()
  const { text, done } = step
  const { onMakeTask, onMakeHabit } = actions
  return (
    <li className="group/item flex items-start gap-2 rounded-xl px-1 text-sm hover:bg-wash">
      <label className="flex min-w-0 flex-1 cursor-pointer items-start gap-2 py-1.5">
        <input
          type="checkbox"
          checked={done}
          onChange={() => actions.onToggle(step)}
          className="mt-0.5 size-4 shrink-0"
        />
        <span className={`min-w-0 break-words ${done ? 'text-muted line-through' : ''}`}>
          {text}
        </span>
      </label>
      {/* Quiet until the mouse or the keyboard is on the row; always there on a touch screen. */}
      <span className="flex shrink-0 transition-opacity group-focus-within/item:opacity-100 group-hover/item:opacity-100 pointer-fine:not-group-hover/item:not-group-focus-within/item:opacity-0">
        {onMakeTask && !done && (
          <IconButton
            icon={CalendarPlus}
            label={t('goals.step.toTask', { text })}
            onClick={() => onMakeTask(step)}
          />
        )}
        {onMakeHabit && !done && (
          <IconButton
            icon={Repeat}
            label={t('goals.step.toHabit', { text })}
            onClick={() => onMakeHabit(step)}
          />
        )}
        <IconButton
          icon={Pencil}
          label={t('goals.edit', { title: text })}
          onClick={() => actions.onEdit(step)}
        />
        <IconButton
          icon={Trash2}
          label={t('goals.delete', { title: text })}
          onClick={() => actions.onDelete(step)}
        />
      </span>
    </li>
  )
}

/** The way to a goal: things to tick, some of them under a group title. */
export function GoalSteps({ goal, actions }: { goal: Goal; actions: StepActions }) {
  const { t } = useTranslation()
  const add = (label: string, group: string | null) => (
    <button
      type="button"
      aria-label={label}
      onClick={() => actions.onAdd(group)}
      className="mt-1 inline-flex items-center gap-1 rounded px-1 text-sm text-muted hover:underline focus-visible:outline-2 focus-visible:outline-accent"
    >
      <Plus size={14} aria-hidden /> {t('goals.step.add')}
    </button>
  )

  return (
    <div className="space-y-2">
      {groupsOf(goal.steps).map(([group, steps]) => {
        const list = (
          <ul>
            {steps.map((step) => (
              <StepRow key={step.id} step={step} actions={actions} />
            ))}
          </ul>
        )
        if (group === null) return <div key="ungrouped">{list}</div>
        return (
          <details key={group} open className="rounded-lg bg-wash px-3 py-2">
            <summary className="cursor-pointer text-sm font-medium">{group}</summary>
            {list}
            {add(t('goals.step.addTo', { name: group }), group)}
          </details>
        )
      })}
      {add(t('goals.step.addTo', { name: goal.title }), null)}
    </div>
  )
}
