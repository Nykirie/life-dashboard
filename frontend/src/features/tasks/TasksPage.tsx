import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { bg, enUS } from 'date-fns/locale'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Field'
import type { Me } from '@/features/auth/api'
import { useMe } from '@/features/auth/useMe'
import { errorMessage } from '@/lib/errors'
import { useToday } from '@/lib/useToday'
import { DayView } from './DayView'
import { InboxView } from './InboxView'
import { MonthView } from './MonthView'
import { TaskDrawer } from './TaskDrawer'
import { WeekView } from './WeekView'
import {
  VIEWS,
  isIsoDate,
  monthGrid,
  monthStartOf,
  periodLabel,
  shiftDate,
  viewRange,
  weekDays,
  weekStartOf,
} from './dates'
import type { View } from './dates'
import { useCategories, useInbox, useOverdue, useTaskMutations, useTasksRange } from './hooks'
import { categoryLabel } from './labels'
import { STATUSES } from './types'
import type { Task, TaskInput, TaskPatch, TaskStatus } from './types'

interface DrawerState {
  /** Changes on every open so the form starts fresh. */
  key: number
  task?: Task
  defaults?: Partial<TaskInput>
}

function TasksContent({ me }: { me: Me }) {
  const { t, i18n } = useTranslation()
  const [params, setParams] = useSearchParams()
  const [statusFilter, setStatusFilter] = useState<'' | TaskStatus>('')
  const [categoryFilter, setCategoryFilter] = useState<string[]>([])
  const [drawer, setDrawer] = useState<DrawerState | null>(null)

  const requested = params.get('view') as View | null
  const view: View = requested && VIEWS.includes(requested) ? requested : 'day'
  const today = useToday(me.timeZone)
  const requestedDate = params.get('date')
  const date = isIsoDate(requestedDate) ? requestedDate : today
  const ws = me.weekStart
  const locale = i18n.language === 'bg' ? bg : enUS

  const range = viewRange(view, date, ws)
  const rangeQuery = useTasksRange(range.from, range.to, view !== 'inbox')
  const inboxQuery = useInbox(view === 'inbox')
  const overdueQuery = useOverdue(today, view === 'day' && date === today)
  const categoriesQuery = useCategories('TASK')
  const mutations = useTaskMutations()

  const categories = categoriesQuery.data
  const categoryMap = useMemo(() => new Map((categories ?? []).map((c) => [c.id, c])), [categories])
  const matches = (task: Task) =>
    (!statusFilter || task.status === statusFilter) &&
    (categoryFilter.length === 0 ||
      (task.categoryId !== null && categoryFilter.includes(task.categoryId)))
  const source = view === 'inbox' ? inboxQuery : rangeQuery
  const tasks = (source.data ?? []).filter(matches)
  const overdue = (overdueQuery.data ?? []).filter(matches)

  const go = (nextView: View, nextDate = date) =>
    setParams(nextView === 'inbox' ? { view: nextView } : { view: nextView, date: nextDate })
  const openDrawer = (state: Omit<DrawerState, 'key'>) => setDrawer({ key: Date.now(), ...state })
  const weekStart = weekStartOf(date, ws)
  const monthStart = monthStartOf(date)

  const newTaskDefaults = (): Partial<TaskInput> => {
    if (view === 'week') return { horizon: 'WEEK', plannedDate: weekStart }
    if (view === 'month') return { horizon: 'MONTH', plannedDate: monthStart }
    if (view === 'inbox') return { horizon: 'NONE' }
    return { horizon: 'DAY', plannedDate: date }
  }
  const createOn = (day: string) => openDrawer({ defaults: { horizon: 'DAY', plannedDate: day } })
  const toggle = (task: Task) =>
    mutations.update.mutate({
      id: task.id,
      patch: { status: task.status === 'DONE' ? 'TODO' : 'DONE' },
    })
  const move = (task: Task, patch: TaskPatch) => mutations.update.mutate({ id: task.id, patch })
  const open = (task: Task) => openDrawer({ task })

  const failed = [...Object.values(mutations), source, categoriesQuery].find((m) => m.isError)
  const loading = source.isPending || categoriesQuery.isPending

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">{t('tasks.title')}</h1>
        <Button
          onClick={() => openDrawer({ defaults: newTaskDefaults() })}
          className="inline-flex items-center gap-1"
        >
          <Plus size={16} aria-hidden /> {t('tasks.newTask')}
        </Button>
      </div>

      <div
        role="tablist"
        aria-label={t('tasks.title')}
        className="flex gap-1 border-b border-sand-200"
      >
        {VIEWS.map((v) => (
          <button
            key={v}
            role="tab"
            type="button"
            aria-selected={v === view}
            onClick={() => go(v)}
            className={`-mb-px border-b-2 px-3 py-1.5 text-sm font-medium ${v === view ? 'border-brown-600 text-brown-800' : 'border-transparent text-brown-600 hover:text-brown-800'}`}
          >
            {t(`tasks.tabs.${v}`)}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {view !== 'inbox' && (
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label={t('tasks.previous')}
              onClick={() => go(view, shiftDate(view, date, -1))}
              className="rounded p-1.5 hover:bg-sand-100"
            >
              <ChevronLeft size={18} aria-hidden />
            </button>
            <Button variant="secondary" onClick={() => go(view, today)}>
              {t('tasks.today')}
            </Button>
            <button
              type="button"
              aria-label={t('tasks.next')}
              onClick={() => go(view, shiftDate(view, date, 1))}
              className="rounded p-1.5 hover:bg-sand-100"
            >
              <ChevronRight size={18} aria-hidden />
            </button>
            <span className="ml-2 font-medium" aria-live="polite">
              {periodLabel(view, date, ws, locale)}
            </span>
          </div>
        )}
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <details className="relative">
            <summary className="cursor-pointer rounded-md border border-sand-200 bg-white px-3 py-2 text-sm">
              {t('tasks.filters.categories')}
              {categoryFilter.length > 0 && ` (${categoryFilter.length})`}
            </summary>
            <div className="absolute right-0 z-10 mt-1 w-56 space-y-1 rounded-md border border-sand-200 bg-white p-2 shadow">
              {(categories ?? []).map((c) => (
                <label key={c.id} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={categoryFilter.includes(c.id)}
                    onChange={(e) =>
                      setCategoryFilter(
                        e.target.checked
                          ? [...categoryFilter, c.id]
                          : categoryFilter.filter((id) => id !== c.id),
                      )
                    }
                    className="accent-brown-600"
                  />
                  <span className="size-2.5 rounded-full" style={{ backgroundColor: c.color }} />
                  {categoryLabel(t, c)}
                </label>
              ))}
            </div>
          </details>
          <Select
            aria-label={t('tasks.filters.status')}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as '' | TaskStatus)}
            className="!w-auto"
          >
            <option value="">{t('tasks.filters.allStatuses')}</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {t(`tasks.status.${s}`)}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {failed && (
        <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-800">
          {errorMessage(t, failed.error)}
        </p>
      )}

      {loading ? (
        <p>{t('common.loading')}</p>
      ) : view === 'day' ? (
        <DayView
          date={date}
          today={today}
          weekStart={weekStart}
          monthStart={monthStart}
          tasks={tasks}
          overdue={overdue}
          categories={categoryMap}
          onToggle={toggle}
          onOpen={open}
          onMoveToToday={(task) => mutations.moveToToday.mutate(task.id)}
          onCreate={() => openDrawer({ defaults: newTaskDefaults() })}
        />
      ) : view === 'week' ? (
        <WeekView
          days={weekDays(date, ws)}
          today={today}
          locale={locale}
          tasks={tasks}
          categories={categoryMap}
          onToggle={toggle}
          onOpen={open}
          onMove={move}
          onCreate={createOn}
          onCreateWeek={() => openDrawer({ defaults: { horizon: 'WEEK', plannedDate: weekStart } })}
        />
      ) : view === 'month' ? (
        <MonthView
          date={date}
          today={today}
          grid={monthGrid(date, ws)}
          monthStart={monthStart}
          locale={locale}
          tasks={tasks}
          categories={categoryMap}
          onOpen={open}
          onCreate={createOn}
          onCreateMonth={() =>
            openDrawer({ defaults: { horizon: 'MONTH', plannedDate: monthStart } })
          }
          onShowDay={(day) => go('day', day)}
        />
      ) : (
        <InboxView
          tasks={tasks}
          categories={categoryMap}
          onToggle={toggle}
          onOpen={open}
          onSchedule={(task) =>
            openDrawer({ task, defaults: { horizon: 'DAY', plannedDate: today } })
          }
          onCreate={() => openDrawer({ defaults: newTaskDefaults() })}
        />
      )}

      {drawer && (
        <TaskDrawer
          key={drawer.key}
          task={drawer.task}
          defaults={drawer.defaults}
          categories={categories ?? []}
          onClose={() => setDrawer(null)}
        />
      )}
    </div>
  )
}

export default function TasksPage() {
  const { data: me } = useMe()
  return me ? <TasksContent me={me} /> : null
}
