import { Pencil, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { IconButton } from '@/components/ui/IconButton'
import { formatDay } from '@/features/tasks/dates'
import { useDateLocale } from '@/lib/useDateLocale'
import { ThoughtEditor } from './ThoughtEditor'
import type { Thought } from './api'

const PAPERS = ['bg-sage-soft', 'bg-paper', 'bg-soft']

/** A thought as a small paper note; the paper follows the day, so it never changes. */
export function ThoughtNote({ thought, onDelete }: { thought: Thought; onDelete: () => void }) {
  const { t } = useTranslation()
  const locale = useDateLocale()
  const [editing, setEditing] = useState(false)
  const { date, text } = thought
  const day = Number(date.slice(8))
  const label = formatDay(date, 'd MMMM yyyy', locale)

  return (
    <li className={`flex min-h-44 min-w-0 flex-col rounded-2xl p-4 ${PAPERS[day % PAPERS.length]}`}>
      <div className="mb-2 flex items-center gap-2">
        <time dateTime={date} aria-label={label} className="flex flex-1 items-baseline gap-2">
          <span className="font-display text-2xl tabular-nums text-accent">{day}</span>
          <span className="text-xs text-muted">{formatDay(date, 'EEEE', locale)}</span>
        </time>
        {!editing && (
          <>
            <IconButton
              icon={Pencil}
              label={t('thoughts.editOf', { date: label })}
              onClick={() => setEditing(true)}
            />
            <IconButton
              icon={Trash2}
              label={t('thoughts.delete', { date: label })}
              onClick={onDelete}
            />
          </>
        )}
      </div>
      {editing ? (
        <ThoughtEditor date={date} initial={text} onDone={() => setEditing(false)} />
      ) : (
        <p
          className={`whitespace-pre-wrap break-words leading-snug ${text.length < 90 ? 'text-lg' : 'text-sm'}`}
        >
          {text}
        </p>
      )}
    </li>
  )
}
