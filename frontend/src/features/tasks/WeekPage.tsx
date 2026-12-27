import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { Select } from '@/components/ui/Field'
import { IconButton } from '@/components/ui/IconButton'
import type { Me } from '@/features/auth/api'
import { useMe } from '@/features/auth/useMe'
import { useDateLocale } from '@/lib/useDateLocale'
import { usePrefetch } from '@/lib/usePrefetch'
import { useToday } from '@/lib/useToday'
import { TaskDrawer } from './TaskDrawer'
import { WeekView } from './WeekView'
import { isIsoDate, monthStartOf, periodLabel, shiftDate, weekDays } from './dates'
import { tasksRange, useCategories, useInbox, useTaskMutations, useTasksRange } from './hooks'
import { categoryLabel } from './labels'
import { STATUSES } from './types'
import type { Task, TaskInput, TaskStatus } from './types'

interface DrawerState {
  /** Changes on every open so the form starts fresh. */
  key: number
  task?: Task
  defaults?: Partial<TaskInput>
}

/** Every task in one place: the week with its days, and below it what has no day yet. */
function WeekContent({ me }: { me: Me }) {
  const { t } = useTranslation()
  const locale = useDateLocale()
  const [params, setParams] = useSearchParams()
  const [statusFilter, setStatusFilter] = useState<'' | TaskStatus>('')
  const [categoryFilter, setCategoryFilter] = useState<string[]>([])
  const [drawer, setDrawer] = useState<DrawerState | null>(null)

  const today = useToday(me.timeZone)
  const requested = params.get('date')
  const date = isIsoDate(requested) ? requested : today
  const days = weekDays(date, me.weekStart)

  // From the first of the month, where the tasks for the whole month stand.
  const rangeOf = (day: string): [string, string] => {
    const week = weekDays(day, me.weekStart)
    return [monthStartOf(week[0]), week[6]]
  }
  const range = useTasksRange(...rangeOf(date))
  usePrefetch(
    tasksRange(...rangeOf(shiftDate('week', date, -1))),
    tasksRange(...rangeOf(shiftDate('week', date, 1))),
  )
  const inbox = useInbox()
  const categories = useCategories('TASK')
  const mutations = useTaskMutations()

  const categoryMap = useMemo(
    () => new Map((categories.data ?? []).map((c) => [c.id, c])),
    [categories.data],
  )
  const matches = (task: Task) =>
    (!statusFilter || task.status === statusFilter) &&
    (categoryFilter.length === 0 ||
      (task.categoryId !== null && categoryFilter.includes(task.categoryId)))
  const tasks = [...(range.data ?? []), ...(inbox.data ?? [])].filter(matches)

  const go = (to: string) => setParams({ date: to })
  const openDrawer = (state: Omit<DrawerState, 'key'>) => setDrawer({ key: Date.now(), ...state })

  return (
    <div data-fill className="flex flex-1 flex-col space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1">
          <IconButton
            icon={ChevronLeft}
            label={t('tasks.previous')}
            onClick={() => go(shiftDate('week', date, -1))}
          />
          <span className="min-w-48 text-center font-medium" aria-live="polite">
            {periodLabel('week', date, me.weekStart, locale)}
          </span>
          <IconButton
            icon={ChevronRight}
            label={t('tasks.next')}
            onClick={() => go(shiftDate('week', date, 1))}
          />
          {!days.includes(today) && (
            <Button variant="secondary" className="ml-2" onClick={() => go(today)}>
              {t('tasks.thisWeek')}
            </Button>
          )}
        </div>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <details className="relative">
            <summary className="select cursor-pointer list-none rounded-xl border border-line bg-white py-2 pl-3 pr-8 text-sm [&::-webkit-details-marker]:hidden">
              {t('tasks.filters.categories')}
              {categoryFilter.length > 0 && ` (${categoryFilter.length})`}
            </summary>
            <div className="absolute right-0 z-10 mt-1 w-56 space-y-1 rounded-xl border border-line bg-white p-2 shadow">
              {(categories.data ?? []).map((c) => (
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
          <Button
            onClick={() => openDrawer({ defaults: { horizon: 'WEEK', plannedDate: days[0] } })}
            className="inline-flex items-center gap-1"
          >
            <Plus size={16} aria-hidden /> {t('tasks.newTask')}
          </Button>
        </div>
      </div>

      <ErrorNote
        error={
          [...Object.values(mutations), range, inbox, categories].find((q) => q.error)?.error ??
          null
        }
      />

      {range.isPending || categories.isPending ? (
        <p>{t('common.loading')}</p>
      ) : (
        <WeekView
          days={days}
          today={today}
          locale={locale}
          tasks={tasks}
          categories={categoryMap}
          onToggle={(task) =>
            mutations.update.mutate({
              id: task.id,
              patch: { status: task.status === 'DONE' ? 'TODO' : 'DONE' },
            })
          }
          onOpen={(task) => openDrawer({ task })}
          onMove={(task, patch) => mutations.update.mutate({ id: task.id, patch })}
          onCreate={(defaults) => openDrawer({ defaults })}
          onAddGoal={(title) =>
            mutations.create.mutateAsync({
              title,
              notes: null,
              horizon: 'WEEK',
              plannedDate: days[0],
              startTime: null,
              status: 'TODO',
              priority: null,
              estimatedMinutes: null,
              categoryId: null,
            })
          }
        />
      )}

      {drawer && (
        <TaskDrawer
          key={drawer.key}
          task={drawer.task}
          defaults={drawer.defaults}
          categories={categories.data ?? []}
          onClose={() => setDrawer(null)}
        />
      )}
    </div>
  )
}

export default function WeekPage() {
  const { data: me } = useMe()
  return me ? <WeekContent me={me} /> : null
}
