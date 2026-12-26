import { Pencil, Quote } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Card } from '@/components/ui/Card'
import { Sprig } from '@/components/ui/Sprig'
import { ThoughtEditor } from './ThoughtEditor'

/** Today's positive thought on the home screen: written once, then shown as a quote. */
export function ThoughtCard({ date, thought }: { date: string; thought: string | null }) {
  const { t } = useTranslation()
  const [editing, setEditing] = useState(false)

  return (
    <Card
      title={t('thoughts.today')}
      icon={Quote}
      action={
        <Link to="/thoughts" className="text-sm text-muted hover:underline">
          {t('thoughts.all')}
        </Link>
      }
    >
      {thought && !editing ? (
        <div className="relative flex min-h-28 items-start gap-2 rounded-xl bg-sage-soft p-4 pb-10">
          <p className="flex-1 whitespace-pre-wrap break-words text-lg">{thought}</p>
          <button
            type="button"
            aria-label={t('thoughts.edit')}
            onClick={() => setEditing(true)}
            className="rounded-lg p-1.5 hover:bg-white/60"
          >
            <Pencil size={16} aria-hidden />
          </button>
          <Sprig className="absolute bottom-2 right-3 h-8 text-accent" />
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
