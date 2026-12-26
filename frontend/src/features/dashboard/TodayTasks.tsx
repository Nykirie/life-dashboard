import { ListTodo, Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { Input } from '@/components/ui/Field'
import { TaskDrawer } from '@/features/tasks/TaskDrawer'
import { TaskRow } from '@/features/tasks/TaskRow'
import { useCategories, useTaskMutations } from '@/features/tasks/hooks'
import { formatDay } from '@/features/tasks/dates'
import type { WeekStart } from '@/features/auth/api'
import { useDateLocale } from '@/lib/useDateLocale'
import { MiniCalendar } from './MiniCalendar'
import type { Task } from '@/features/tasks/types'
import type { Dashboard } from './types'

const SUBHEADING = 'mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted'

/** Everything to do: late, today, this week and this month, with the month below. */
export function TodayTasks({ data, weekStart }: { data: Dashboard; weekStart: WeekStart }) {
  const { t } = useTranslation()
  const locale = useDateLocale()
  const { data: categories = [] } = useCategories('TASK')
  const byId = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories])
  const { create, update, moveToToday } = useTaskMutations()
  const [title, setTitle] = useState('')
  const [open, setOpen] = useState<Task | null>(null)

  const row = (task: Task, trailing?: React.ReactNode) => (
    <TaskRow
      key={task.id}
      task={task}
      category={task.categoryId ? byId.get(task.categoryId) : undefined}
      onToggle={() =>
        update.mutate({ id: task.id, patch: { status: task.status === 'DONE' ? 'TODO' : 'DONE' } })
      }
      onOpen={setOpen}
      trailing={trailing}
    />
  )

  const add = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    create.mutate(
      {
        title: title.trim(),
        notes: null,
        horizon: 'DAY',
        plannedDate: data.date,
        startTime: null,
        status: 'TODO',
        priority: null,
        estimatedMinutes: null,
        categoryId: null,
      },
      { onSuccess: () => setTitle('') },
    )
  }

  const later = [
    { key: 'tasks.thisWeek', tasks: data.thisWeek },
    { key: 'tasks.thisMonth', tasks: data.thisMonth },
  ].filter((group) => group.tasks.length > 0)

  return (
    <Card
      title={t('tasks.title')}
      icon={ListTodo}
      className="flex flex-col"
      action={
        <Link to="/week" className="text-sm text-muted hover:underline">
          {t('dashboard.openWeek')}
        </Link>
      }
    >
      <div className="mb-5 space-y-4">
        {data.overdue.length > 0 && (
          <section aria-label={t('tasks.overdue')}>
            <h3 className={SUBHEADING}>{t('tasks.overdue')}</h3>
            <div className="space-y-1.5">
              {data.overdue.map((task) =>
                row(
                  task,
                  <>
                    {task.horizon !== 'DAY' && (
                      <span className="shrink-0 text-xs text-muted">
                        {t(task.horizon === 'WEEK' ? 'tasks.lastWeek' : 'tasks.lastMonth')}
                      </span>
                    )}
                    <Button
                      variant="secondary"
                      className="shrink-0 !px-2 !py-0.5 text-xs"
                      onClick={() => moveToToday.mutate(task.id)}
                    >
                      {t('tasks.moveToToday')}
                    </Button>
                  </>,
                ),
              )}
            </div>
          </section>
        )}

        <section aria-label={t('tasks.today')}>
          <h3 className={SUBHEADING}>{t('tasks.today')}</h3>
          {data.today.length === 0 ? (
            <p className="text-sm text-muted">{t('dashboard.noTasks')}</p>
          ) : (
            <div className="space-y-1.5">{data.today.map((task) => row(task))}</div>
          )}
        </section>

        <form onSubmit={add} className="flex gap-2">
          <Input
            aria-label={t('dashboard.addTask')}
            placeholder={t('dashboard.addTask')}
            value={title}
            maxLength={200}
            onChange={(e) => setTitle(e.target.value)}
          />
          <Button
            type="submit"
            aria-label={t('dashboard.addTaskButton')}
            disabled={!title.trim() || create.isPending}
          >
            <Plus size={16} aria-hidden />
          </Button>
        </form>
        <ErrorNote error={create.error ?? update.error ?? moveToToday.error} />

        {later.map((group) => (
          <section key={group.key} aria-label={t(group.key)}>
            <h3 className={SUBHEADING}>{t(group.key)}</h3>
            <div className="space-y-1.5">{group.tasks.map((task) => row(task))}</div>
          </section>
        ))}
      </div>
      <div className="mt-auto border-t border-line pt-4">
        <h3 className={`${SUBHEADING} text-center`}>{formatDay(data.date, 'LLLL yyyy', locale)}</h3>
        <MiniCalendar today={data.date} weekStart={weekStart} dots={data.monthDots} />
      </div>
      {open && (
        <TaskDrawer
          key={open.id}
          task={open}
          categories={categories}
          onClose={() => setOpen(null)}
        />
      )}
    </Card>
  )
}
