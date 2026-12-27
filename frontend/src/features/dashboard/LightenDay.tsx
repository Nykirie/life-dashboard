import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { Drawer } from '@/components/ui/Drawer'
import { ErrorNote } from '@/components/ui/ErrorNote'
import type { WeekStart } from '@/features/auth/api'
import { formatDay } from '@/features/tasks/dates'
import { useTaskMutations, useTasksRange } from '@/features/tasks/hooks'
import type { Task } from '@/features/tasks/types'
import { useDateLocale } from '@/lib/useDateLocale'
import { daysAhead, spread } from './spread'

interface Props {
  /** What is still to do today, the late tasks too. */
  tasks: Task[]
  today: string
  weekStart: WeekStart
  onClose: () => void
}

/** Chooses what stays for today; the rest is spread over the days ahead. Nothing is deleted. */
export function LightenDay({ tasks: current, today, weekStart, onClose }: Props) {
  const { t } = useTranslation()
  const locale = useDateLocale()
  const { reschedule } = useTaskMutations()
  // The list stays as it was on opening, so that it can be put back.
  const [tasks] = useState(current)
  const [kept, setKept] = useState(
    () =>
      new Set(
        tasks
          .filter((x) => x.priority === 'HIGH' || (x.plannedDate === today && x.startTime))
          .map((x) => x.id),
      ),
  )
  const [moved, setMoved] = useState<number | null>(null)

  const days = daysAhead(today, weekStart)
  const nextWeek = days.length === 7
  const later = nextWeek ? t('dashboard.lighten.nextWeek') : t('tasks.thisWeek')
  const planned = useTasksRange(days[0], days[days.length - 1])

  const isToday = (task: Task) => task.horizon === 'DAY' && task.plannedDate === today
  const toMove = tasks.filter((x) => !kept.has(x.id))
  const newDay = spread(toMove, days, planned.data ?? [])
  const changed = tasks.filter((x) => !kept.has(x.id) || !isToday(x))

  const choose = (id: string, forToday: boolean) =>
    setKept((old) => {
      const next = new Set(old)
      if (forToday) next.add(id)
      else next.delete(id)
      return next
    })

  const save = () =>
    reschedule.mutate(
      changed.map(({ id }) => ({
        id,
        patch: kept.has(id)
          ? { horizon: 'DAY', plannedDate: today }
          : { horizon: 'DAY', plannedDate: newDay.get(id) },
      })),
      { onSuccess: () => setMoved(toMove.length) },
    )

  const undo = () =>
    reschedule.mutate(
      changed.map(({ id, horizon, plannedDate, startTime }) => ({
        id,
        patch: { horizon, plannedDate, startTime },
      })),
      { onSuccess: () => setMoved(null) },
    )

  return (
    <Drawer title={t('dashboard.lighten.title')} onClose={onClose}>
      {tasks.length === 0 ? (
        <p className="text-sm">{t('dashboard.lighten.nothing')}</p>
      ) : moved !== null ? (
        <div className="space-y-4">
          <p role="status" className="text-sm">
            {t(nextWeek ? 'dashboard.lighten.movedNext' : 'dashboard.lighten.moved', {
              count: moved,
            })}
          </p>
          <ErrorNote error={reschedule.error} />
          <div className="flex gap-2">
            <Button autoFocus onClick={onClose}>
              {t('common.close')}
            </Button>
            <Button variant="secondary" disabled={reschedule.isPending} onClick={undo}>
              {t('dashboard.lighten.undo')}
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-muted">{t('dashboard.lighten.hint')}</p>
          <p className="rounded-xl bg-sage-soft px-3 py-2 text-sm">
            {nextWeek
              ? t('dashboard.lighten.spreadNext', { day: formatDay(today, 'EEEE', locale) })
              : t('dashboard.lighten.spread')}
          </p>
          <ul className="divide-y divide-line">
            {tasks.map((task) => {
              const stays = kept.has(task.id)
              return (
                <li key={task.id} className="flex items-center gap-3 py-2 text-sm">
                  <span className="min-w-0 flex-1 break-words">
                    {task.startTime && isToday(task) && (
                      <span className="mr-1 text-muted">{task.startTime.slice(0, 5)}</span>
                    )}
                    {task.title}
                    <span className="flex gap-2 text-xs text-muted">
                      {!isToday(task) && <span>{t('tasks.overdue')}</span>}
                      {!stays && !planned.isPending && (
                        <span className="font-medium text-accent">
                          {formatDay(newDay.get(task.id)!, 'EEE, d MMM', locale)}
                        </span>
                      )}
                    </span>
                  </span>
                  <div
                    role="group"
                    aria-label={task.title}
                    className="grid shrink-0 grid-cols-2 rounded-xl border border-line p-0.5"
                  >
                    {[true, false].map((forToday) => (
                      <button
                        key={String(forToday)}
                        type="button"
                        aria-pressed={stays === forToday}
                        onClick={() => choose(task.id, forToday)}
                        className={`rounded-lg px-2.5 py-1 focus-visible:outline-2 focus-visible:outline-accent ${
                          stays === forToday
                            ? 'bg-sage-soft font-medium text-accent-strong'
                            : 'text-muted hover:bg-soft'
                        }`}
                      >
                        {forToday ? t('tasks.today') : later}
                      </button>
                    ))}
                  </div>
                </li>
              )
            })}
          </ul>
          <ErrorNote error={reschedule.error} />
          <div className="flex gap-2">
            <Button
              disabled={reschedule.isPending || planned.isPending}
              onClick={changed.length > 0 ? save : onClose}
            >
              {toMove.length > 0
                ? t('dashboard.lighten.move', { count: toMove.length })
                : t('dashboard.lighten.keepAll')}
            </Button>
            <Button variant="secondary" onClick={onClose}>
              {t('common.cancel')}
            </Button>
          </div>
        </div>
      )}
    </Drawer>
  )
}
