import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { categoryLabel } from './labels'
import type { Category, Task } from './types'

interface TaskRowProps {
  task: Task
  category?: Category
  onToggle: (task: Task) => void
  onOpen: (task: Task) => void
  /** Drag handle (week view). */
  handle?: ReactNode
  /** Extra action or label shown at the end (Move to today, Schedule). */
  trailing?: ReactNode
  compact?: boolean
}

export function TaskRow({
  task,
  category,
  onToggle,
  onOpen,
  handle,
  trailing,
  compact,
}: TaskRowProps) {
  const { t } = useTranslation()
  const done = task.status === 'DONE'

  return (
    <div className="flex items-center gap-2 rounded-md border border-sand-200 bg-white px-2 py-1.5 text-sm">
      {handle}
      <input
        type="checkbox"
        checked={done}
        onChange={() => onToggle(task)}
        aria-label={t('tasks.markDone', { title: task.title })}
        className="size-4 shrink-0 accent-brown-600"
      />
      {category && (
        <span
          className="size-2.5 shrink-0 rounded-full"
          style={{ backgroundColor: category.color }}
          title={categoryLabel(t, category)}
        />
      )}
      <button
        type="button"
        onClick={() => onOpen(task)}
        className={`min-w-0 flex-1 truncate text-left hover:underline ${done ? 'text-brown-600 line-through' : ''}`}
      >
        {task.startTime && (
          <span className="mr-1 text-brown-600">{task.startTime.slice(0, 5)}</span>
        )}
        {task.title}
      </button>
      {!compact && task.status === 'IN_PROGRESS' && (
        <span className="rounded bg-sand-100 px-1.5 text-xs">{t('tasks.status.IN_PROGRESS')}</span>
      )}
      {!compact && task.priority === 'HIGH' && (
        <span className="rounded bg-red-100 px-1.5 text-xs text-red-800">
          {t('tasks.priority.HIGH')}
        </span>
      )}
      {trailing}
    </div>
  )
}
