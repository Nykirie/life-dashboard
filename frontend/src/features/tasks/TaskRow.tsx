import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { categoryLabel } from './labels'
import type { Category, Task } from './types'

const PRIORITY = { HIGH: 'bg-high', MEDIUM: 'bg-medium', LOW: 'bg-soft' }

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
  /** In a narrow column the title is written in full and the handle shows under the pointer. */
  stacked?: boolean
}

export function TaskRow({
  task,
  category,
  onToggle,
  onOpen,
  handle,
  trailing,
  compact,
  stacked,
}: TaskRowProps) {
  const { t } = useTranslation()
  const done = task.status === 'DONE'

  return (
    <div
      className={`flex text-sm ${stacked ? 'group relative items-start gap-1.5' : 'items-center gap-2.5'} ${compact ? `${stacked ? 'px-1.5' : 'px-2'} py-1.5` : 'border-b border-line py-2 last:border-0'}`}
    >
      {!stacked && handle}
      <input
        type="checkbox"
        checked={done}
        onChange={() => onToggle(task)}
        aria-label={t('tasks.markDone', { title: task.title })}
        className={`size-4.5 shrink-0 ${stacked ? 'mt-px' : ''}`}
      />
      {category && (
        <span
          className={`size-2.5 shrink-0 rounded-full ${stacked ? 'mt-1.25' : ''}`}
          style={{ backgroundColor: category.color }}
          title={categoryLabel(t, category)}
        />
      )}
      <button
        type="button"
        onClick={() => onOpen(task)}
        className={`min-w-0 flex-1 text-left hover:underline ${stacked ? 'break-words' : 'truncate'} ${done ? 'text-muted line-through' : ''}`}
      >
        {task.startTime && <span className="mr-1 text-muted">{task.startTime.slice(0, 5)}</span>}
        {task.title}
      </button>
      {!compact && task.status === 'IN_PROGRESS' && (
        <span className="rounded bg-soft px-1.5 text-xs">{t('tasks.status.IN_PROGRESS')}</span>
      )}
      {!compact && task.priority && (
        <span className={`rounded-lg px-2 py-0.5 text-xs ${PRIORITY[task.priority]}`}>
          {t(`tasks.priority.${task.priority}`)}
        </span>
      )}
      {trailing}
      {stacked && (
        <span className="rounded bg-sage-soft xl:absolute xl:right-1 xl:top-2 xl:opacity-0 xl:focus-within:opacity-100 xl:group-hover:opacity-100 xl:pointer-coarse:opacity-100">
          {handle}
        </span>
      )}
    </div>
  )
}
