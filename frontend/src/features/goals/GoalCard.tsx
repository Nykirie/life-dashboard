import { CalendarDays, Check, Pencil, RotateCcw, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { IconButton } from '@/components/ui/IconButton'
import { fileUrl } from '@/features/files/api'
import { formatDay } from '@/features/tasks/dates'
import { useDateLocale } from '@/lib/useDateLocale'
import type { Goal } from './api'
import { tagLabel } from './tags'

interface Props {
  goal: Goal
  today: string
  busy: boolean
  onSetCompleted: (completed: boolean) => void
  onEdit: () => void
  onDelete: () => void
}

export function GoalCard({ goal, today, busy, onSetCompleted, onEdit, onDelete }: Props) {
  const { t } = useTranslation()
  const locale = useDateLocale()
  const { title, targetDate, completedAt } = goal
  const day = (date: string) => formatDay(date, 'd MMM yyyy', locale)
  const late = !completedAt && targetDate !== null && targetDate < today

  return (
    <li className="flex flex-col overflow-hidden rounded-xl border border-line bg-white">
      {goal.imageFileId && (
        <img
          src={fileUrl(goal.imageFileId)}
          alt=""
          loading="lazy"
          className="aspect-video w-full object-cover"
        />
      )}
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="break-words font-semibold tracking-tight text-lg leading-snug">{title}</h3>
        {goal.description && (
          <p className="whitespace-pre-wrap break-words text-sm">{goal.description}</p>
        )}
        {goal.tags.length > 0 && (
          <ul className="flex flex-wrap gap-1.5">
            {goal.tags.map((tag) => (
              <li key={tag} className="rounded-full bg-soft px-2.5 py-0.5 text-xs">
                {tagLabel(t, tag)}
              </li>
            ))}
          </ul>
        )}
        {(completedAt || targetDate) && (
          <p className="flex items-center gap-1.5 text-xs text-muted">
            {completedAt ? <Check size={14} aria-hidden /> : <CalendarDays size={14} aria-hidden />}
            {completedAt
              ? t('goals.completedOn', { date: day(completedAt) })
              : t(late ? 'goals.wasDue' : 'goals.due', { date: day(targetDate!) })}
          </p>
        )}
        <div className="mt-auto flex items-center justify-between pt-2">
          <Button
            variant="secondary"
            className="inline-flex items-center gap-1.5 !px-3 !py-1.5"
            disabled={busy}
            aria-label={t(completedAt ? 'goals.reopenNamed' : 'goals.completeNamed', { title })}
            onClick={() => onSetCompleted(!completedAt)}
          >
            {completedAt ? <RotateCcw size={15} aria-hidden /> : <Check size={15} aria-hidden />}
            {t(completedAt ? 'goals.reopen' : 'goals.complete')}
          </Button>
          <span className="flex">
            <IconButton icon={Pencil} label={t('goals.edit', { title })} onClick={onEdit} />
            <IconButton icon={Trash2} label={t('goals.delete', { title })} onClick={onDelete} />
          </span>
        </div>
      </div>
    </li>
  )
}
