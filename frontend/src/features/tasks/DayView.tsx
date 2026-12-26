import { CalendarRange, History, ListTodo } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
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

  const later = [
    { key: 'tasks.thisWeek', tasks: weekTasks },
    { key: 'tasks.thisMonth', tasks: monthTasks },
  ].filter((group) => group.tasks.length > 0)

  return (
    <div className={`grid items-start gap-5 ${later.length > 0 ? 'lg:grid-cols-2' : ''}`}>
      <div className="min-w-0 space-y-5">
        {date === today && overdue.length > 0 && (
          <Card title={t('tasks.overdue')} icon={History}>
            {overdue.map((task) =>
              row(
                task,
                <>
                  {task.horizon !== 'DAY' && (
                    <span className="text-xs text-muted">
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
          </Card>
        )}
        <Card title={t(date === today ? 'tasks.today' : 'tasks.tabs.day')} icon={ListTodo}>
          {dayTasks.length === 0 ? (
            <div className="py-4 text-center">
              <p className="mb-3 text-sm">{t('tasks.empty.day')}</p>
              <Button onClick={onCreate}>{t('tasks.newTask')}</Button>
            </div>
          ) : (
            dayTasks.map((task) => row(task))
          )}
        </Card>
      </div>
      {later.length > 0 && (
        <div className="min-w-0 space-y-5">
          {later.map((group) => (
            <Card key={group.key} title={t(group.key)} icon={CalendarRange}>
              {group.tasks.map((task) => row(task))}
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
