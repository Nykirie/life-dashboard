import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { TaskRow } from './TaskRow'
import type { Category, Task } from './types'

interface Props {
  date: string
  today: string
  weekStart: string
  monthStart: string
  tasks: Task[]
  overdue: Task[]
  categories: Map<string, Category>
  onToggle: (task: Task) => void
  onOpen: (task: Task) => void
  onMoveToToday: (task: Task) => void
  onCreate: () => void
}

function Heading({ children }: { children: string }) {
  return (
    <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-brown-600">
      {children}
    </h3>
  )
}

export function DayView({
  date,
  today,
  weekStart,
  monthStart,
  tasks,
  overdue,
  categories,
  onToggle,
  onOpen,
  onMoveToToday,
  onCreate,
}: Props) {
  const { t } = useTranslation()
  const dayTasks = tasks.filter((x) => x.horizon === 'DAY' && x.plannedDate === date)
  const weekTasks = tasks.filter((x) => x.horizon === 'WEEK' && x.plannedDate === weekStart)
  const monthTasks = tasks.filter((x) => x.horizon === 'MONTH' && x.plannedDate === monthStart)
  const row = (task: Task, trailing?: React.ReactNode) => (
    <TaskRow
      key={task.id}
      task={task}
      category={task.categoryId ? categories.get(task.categoryId) : undefined}
      onToggle={onToggle}
      onOpen={onOpen}
      trailing={trailing}
    />
  )

  return (
    <div className="space-y-6">
      {date === today && overdue.length > 0 && (
        <section aria-label={t('tasks.overdue')}>
          <Heading>{t('tasks.overdue')}</Heading>
          <div className="space-y-1.5">
            {overdue.map((task) =>
              row(
                task,
                <>
                  {task.horizon !== 'DAY' && (
                    <span className="text-xs text-brown-600">
                      {t(task.horizon === 'WEEK' ? 'tasks.lastWeek' : 'tasks.lastMonth')}
                    </span>
                  )}
                  <Button
                    variant="secondary"
                    className="!px-2 !py-0.5 text-xs"
                    onClick={() => onMoveToToday(task)}
                  >
                    {t('tasks.moveToToday')}
                  </Button>
                </>,
              ),
            )}
          </div>
        </section>
      )}

      <section aria-label={t('tasks.tabs.day')}>
        {dayTasks.length === 0 ? (
          <div className="rounded-md border border-dashed border-sand-200 p-6 text-center">
            <p className="mb-3 text-sm">{t('tasks.empty.day')}</p>
            <Button onClick={onCreate}>{t('tasks.newTask')}</Button>
          </div>
        ) : (
          <div className="space-y-1.5">{dayTasks.map((task) => row(task))}</div>
        )}
      </section>

      {(weekTasks.length > 0 || monthTasks.length > 0) && (
        <details className="rounded-md border border-sand-200 p-3">
          <summary className="cursor-pointer text-sm font-semibold">
            {t('tasks.thisWeek')} / {t('tasks.thisMonth')}
          </summary>
          <div className="mt-3 space-y-3">
            {weekTasks.length > 0 && (
              <div>
                <Heading>{t('tasks.thisWeek')}</Heading>
                <div className="space-y-1.5">{weekTasks.map((task) => row(task))}</div>
              </div>
            )}
            {monthTasks.length > 0 && (
              <div>
                <Heading>{t('tasks.thisMonth')}</Heading>
                <div className="space-y-1.5">{monthTasks.map((task) => row(task))}</div>
              </div>
            )}
          </div>
        </details>
      )}
    </div>
  )
}
