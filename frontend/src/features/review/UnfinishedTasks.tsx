import { ArrowRight, Check, ListTodo, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Card } from '@/components/ui/Card'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { IconButton } from '@/components/ui/IconButton'
import { weekDays } from '@/features/tasks/dates'
import type { WeekStart } from '@/features/auth/api'
import { useTaskMutations, useTasksRange } from '@/features/tasks/hooks'

interface Props {
  week: string
  /** First day of the week the tasks can be moved to. */
  ahead: string
  weekStart: WeekStart
}

/** What was planned for the week and is still open: move it on, mark it done, or let it go. */
export function UnfinishedTasks({ week, ahead, weekStart }: Props) {
  const { t } = useTranslation()
  const { data, error } = useTasksRange(week, weekDays(week, weekStart)[6])
  const { update, remove } = useTaskMutations()
  const open = data?.filter(
    (x) => x.status !== 'DONE' && (x.horizon === 'DAY' || x.horizon === 'WEEK'),
  )

  return (
    <Card title={t('review.unfinished')} icon={ListTodo} className="flex-1">
      <ErrorNote error={error ?? update.error ?? remove.error} />
      {open?.length === 0 && <p className="text-sm">{t('review.allDone')}</p>}
      <ul className="max-h-80 divide-y divide-line overflow-y-auto text-sm">
        {open?.map(({ id, title }) => (
          <li key={id} className="flex items-center gap-1 py-1.5">
            <span className="min-w-0 flex-1 break-words">{title}</span>
            <IconButton
              icon={ArrowRight}
              label={t('review.moveOn', { title })}
              onClick={() =>
                update.mutate({
                  id,
                  patch: { horizon: 'WEEK', plannedDate: ahead, startTime: null },
                })
              }
            />
            <IconButton
              icon={Check}
              label={t('tasks.markDone', { title })}
              onClick={() => update.mutate({ id, patch: { status: 'DONE' } })}
            />
            <IconButton
              icon={Trash2}
              label={t('review.letGo', { title })}
              disabled={remove.isPending}
              onClick={() => remove.mutate(id)}
            />
          </li>
        ))}
      </ul>
    </Card>
  )
}
