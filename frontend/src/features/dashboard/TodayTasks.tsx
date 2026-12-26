import { ListTodo, Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { Input } from '@/components/ui/Field'
import { FitList } from '@/components/ui/FitList'
import { TaskDrawer } from '@/features/tasks/TaskDrawer'
import { TaskRow } from '@/features/tasks/TaskRow'
import { useCategories, useTaskMutations } from '@/features/tasks/hooks'
import type { Task } from '@/features/tasks/types'
import type { Dashboard } from './types'

const SUBHEADING = 'text-xs font-semibold uppercase tracking-wide text-muted'

const ORDER = { HIGH: 0, MEDIUM: 1, LOW: 2 }

/** The most important first and the done ones last; equal ones keep their order, by time. */
function byPriority(tasks: Task[]) {
  const rank = (task: Task) => {
    if (task.status === 'DONE') return 4
    return task.priority ? ORDER[task.priority] : 3
  }
  return tasks.toSorted((a, b) => rank(a) - rank(b))
}

/** Everything to do: today, late, this week and this month. */
export function TodayTasks({ data }: { data: Dashboard }) {
  const { t } = useTranslation()
  const { data: categories = [] } = useCategories('TASK')
  const byId = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories])
  const { create, update, moveToToday } = useTaskMutations()
  const [title, setTitle] = useState('')
  const [open, setOpen] = useState<Task | null>(null)

  const row = (task: Task, trailing?: React.ReactNode) => (
    <div key={task.id} data-fit className="border-b border-line last:border-0">
      <TaskRow
        task={task}
        category={task.categoryId ? byId.get(task.categoryId) : undefined}
        onToggle={() =>
          update.mutate({
            id: task.id,
            patch: { status: task.status === 'DONE' ? 'TODO' : 'DONE' },
          })
        }
        onOpen={setOpen}
        trailing={trailing}
      />
    </div>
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

  const hasOther = data.overdue.length > 0 || later.length > 0

  return (
    <Card
      title={t('tasks.title')}
      icon={ListTodo}
      className="flex flex-col xl:grow-[999]"
      action={
        <Link to="/week" className="text-sm text-muted hover:underline">
          {t('dashboard.openWeek')}
        </Link>
      }
    >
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
      <FitList
        className="mt-3"
        more={(count) => (
          <>
            <span>{t('dashboard.more', { count })}</span>
            <Link to="/week" className="underline">
              {t('dashboard.moreTasks')}
            </Link>
          </>
        )}
      >
        <div className="space-y-3">
          {(data.today.length > 0 || !hasOther) && (
            <section data-fit-group aria-label={t('tasks.today')}>
              <h3 className={SUBHEADING}>{t('tasks.today')}</h3>
              {data.today.length === 0 ? (
                <p className="text-sm text-muted">{t('dashboard.noTasks')}</p>
              ) : (
                <div>{byPriority(data.today).map((task) => row(task))}</div>
              )}
            </section>
          )}

          {data.overdue.length > 0 && (
            <section data-fit-group aria-label={t('tasks.overdue')}>
              <h3 className={SUBHEADING}>{t('tasks.overdue')}</h3>
              <div>
                {byPriority(data.overdue).map((task) =>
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

          {later.map((group) => (
            <section data-fit-group key={group.key} aria-label={t(group.key)}>
              <h3 className={SUBHEADING}>{t(group.key)}</h3>
              <div>{byPriority(group.tasks).map((task) => row(task))}</div>
            </section>
          ))}
        </div>
      </FitList>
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
