import { Cloud, Feather, ListTodo, Plus } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { Input } from '@/components/ui/Field'
import { FitList } from '@/components/ui/FitList'
import type { WeekStart } from '@/features/auth/api'
import { TaskDrawer } from '@/features/tasks/TaskDrawer'
import { TaskRow } from '@/features/tasks/TaskRow'
import { useCategories, useTaskMutations } from '@/features/tasks/hooks'
import { plainTask } from '@/features/tasks/types'
import type { Task } from '@/features/tasks/types'
import { EmptyHead } from './EmptyHead'
import { LightenDay } from './LightenDay'
import type { Dashboard } from './types'

const SUBHEADING = 'text-sm font-medium text-muted'

const PANEL_BUTTON = 'inline-flex items-center justify-center gap-2 !px-3'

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
export function TodayTasks({ data, weekStart }: { data: Dashboard; weekStart: WeekStart }) {
  const { t } = useTranslation()
  const { data: categories = [] } = useCategories('TASK')
  const byId = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories])
  const { create, update, moveToToday } = useTaskMutations()
  const [title, setTitle] = useState('')
  const [open, setOpen] = useState<Task | null>(null)
  const [panel, setPanel] = useState<'lighten' | 'empty' | null>(null)
  const [thoughts, setThoughts] = useState('')
  const closePanel = useCallback(() => setPanel(null), [])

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
    create.mutate(plainTask(title.trim(), 'DAY', data.date), { onSuccess: () => setTitle('') })
  }

  const later = [
    { key: 'tasks.thisWeek', tasks: data.thisWeek },
    { key: 'tasks.thisMonth', tasks: data.thisMonth },
  ].filter((group) => group.tasks.length > 0)

  const toDo = [...data.overdue, ...data.today].filter((x) => x.status !== 'DONE')
  const tired = toDo.length > 1 && (data.mood?.energy ?? 5) <= 2

  const hasOther = data.overdue.length > 0 || later.length > 0

  return (
    <Card
      title={t('tasks.title')}
      icon={ListTodo}
      className="flex grow flex-col"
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
        more={(count) => <Link to="/week">{t('dashboard.more', { count })}</Link>}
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
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Button
          variant="secondary"
          className={`${PANEL_BUTTON} ${tired ? '!border-sage !bg-sage-soft' : ''}`}
          onClick={() => setPanel('lighten')}
        >
          <Feather size={16} className="shrink-0 text-accent" aria-hidden />
          {t('dashboard.lighten.title')}
        </Button>
        <Button variant="secondary" className={PANEL_BUTTON} onClick={() => setPanel('empty')}>
          <Cloud size={16} className="shrink-0 text-accent" aria-hidden />
          {t('dashboard.emptyHead.title')}
        </Button>
      </div>
      {panel === 'lighten' && (
        <LightenDay
          tasks={byPriority(toDo)}
          today={data.date}
          weekStart={weekStart}
          onClose={closePanel}
        />
      )}
      {panel === 'empty' && <EmptyHead text={thoughts} onText={setThoughts} onClose={closePanel} />}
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
