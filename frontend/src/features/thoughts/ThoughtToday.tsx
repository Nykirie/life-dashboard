import { Pencil } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { IconButton } from '@/components/ui/IconButton'
import { Sprig } from '@/components/ui/Sprig'
import { ThoughtEditor } from './ThoughtEditor'

/** Today's positive thought: written once, then shown as a quote. */
export function ThoughtToday({ date, thought }: { date: string; thought: string | null }) {
  const { t } = useTranslation()
  const [editing, setEditing] = useState(false)

  return (
    <section aria-label={t('thoughts.today')} className="flex flex-1 flex-col">
      <div className="mb-1.5 flex justify-between gap-3 text-sm">
        <h3 className="font-medium">{t('thoughts.today')}</h3>
        <Link to="/thoughts" className="text-muted hover:underline">
          {t('thoughts.all')}
        </Link>
      </div>
      {thought && !editing ? (
        <div className="relative flex h-0 min-h-20 grow items-start gap-2 overflow-y-auto rounded-xl bg-sage-soft px-3 py-2 text-sm">
          <p className="min-w-0 flex-1 whitespace-pre-wrap break-words">{thought}</p>
          <IconButton icon={Pencil} label={t('thoughts.edit')} onClick={() => setEditing(true)} />
          <Sprig className="pointer-events-none absolute bottom-2 right-3 h-6 text-accent" />
        </div>
      ) : (
        <ThoughtEditor
          key={date}
          short
          date={date}
          initial={thought ?? ''}
          onDone={editing ? () => setEditing(false) : undefined}
        />
      )}
    </section>
  )
}
