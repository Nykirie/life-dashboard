import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { Drawer } from '@/components/ui/Drawer'
import { ErrorNote } from '@/components/ui/ErrorNote'
import type { WeekStart } from '@/features/auth/api'
import { shiftDate, weekDays } from '@/features/tasks/dates'
import { useTaskMutations } from '@/features/tasks/hooks'
import type { Task } from '@/features/tasks/types'

interface Props {
  /** What is still to do today, the late tasks too. */
  tasks: Task[]
  today: string
  weekStart: WeekStart
  onClose: () => void
}

/** Chooses what stays for today; the rest waits for later in the week. Nothing is deleted. */
export function LightenDay({ tasks: current, today, weekStart, onClose }: Props) {
  const { t } = useTranslation()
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

  // On the last day nothing is left of this week.
  const nextWeek = weekDays(today, weekStart)[6] === today
  const week = nextWeek ? shiftDate('day', today, 1) : today
  const later = nextWeek ? t('dashboard.lighten.nextWeek') : t('tasks.thisWeek')

  const isToday = (task: Task) => task.horizon === 'DAY' && task.plannedDate === today
  const toMove = tasks.filter((x) => !kept.has(x.id))
  const changed = tasks.filter((x) => !kept.has(x.id) || !isToday(x))

  const toggle = (id: string) =>
    setKept((old) => {
      const next = new Set(old)
      if (!next.delete(id)) next.add(id)
      return next
    })

  const save = () =>
    reschedule.mutate(
      changed.map(({ id }) => ({
        id,
        patch: kept.has(id)
          ? { horizon: 'DAY', plannedDate: today }
          : { horizon: 'WEEK', plannedDate: week, startTime: null },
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
          <p className="text-sm text-muted">
            {t(nextWeek ? 'dashboard.lighten.hintNext' : 'dashboard.lighten.hint')}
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
                    {!isToday(task) && (
                      <span className="ml-2 text-xs text-muted">{t('tasks.overdue')}</span>
                    )}
                  </span>
                  <button
                    type="button"
                    aria-pressed={stays}
                    aria-label={t('dashboard.lighten.keep', { title: task.title })}
                    onClick={() => toggle(task.id)}
                    className={`w-32 shrink-0 rounded-xl border px-3 py-1.5 focus-visible:outline-2 focus-visible:outline-accent ${
                      stays
                        ? 'border-sage bg-sage-soft font-medium text-accent-strong'
                        : 'border-line bg-white hover:bg-soft'
                    }`}
                  >
                    {stays ? t('tasks.today') : later}
                  </button>
                </li>
              )
            })}
          </ul>
          <ErrorNote error={reschedule.error} />
          <div className="flex gap-2">
            <Button disabled={reschedule.isPending} onClick={changed.length > 0 ? save : onClose}>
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
