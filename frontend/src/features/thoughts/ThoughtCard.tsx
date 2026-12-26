import { Pencil } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Card } from '@/components/ui/Card'
import { ThoughtEditor } from './ThoughtEditor'

/** Today's positive thought on the home screen: written once, then shown as a quote. */
export function ThoughtCard({ date, thought }: { date: string; thought: string | null }) {
  const { t } = useTranslation()
  const [editing, setEditing] = useState(false)

  return (
    <Card
      title={t('thoughts.today')}
      tint="lavender"
      action={
        <Link to="/thoughts" className="text-sm text-muted hover:underline">
          {t('thoughts.all')}
        </Link>
      }
    >
      {thought && !editing ? (
        <div className="flex items-start gap-2">
          <p className="flex-1 whitespace-pre-wrap break-words font-semibold tracking-tight text-lg italic">
            {thought}
          </p>
          <button
            type="button"
            aria-label={t('thoughts.edit')}
            onClick={() => setEditing(true)}
            className="rounded p-1.5 hover:bg-soft"
          >
            <Pencil size={16} aria-hidden />
          </button>
        </div>
      ) : (
        <ThoughtEditor
          key={date}
          date={date}
          initial={thought ?? ''}
          onDone={editing ? () => setEditing(false) : undefined}
        />
      )}
    </Card>
  )
}
