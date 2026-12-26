import { Plus, Target } from 'lucide-react'
import { useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Field'

interface Props {
  /** All tasks of the week, also those with a day. */
  done: number
  total: number
  onAdd: (title: string) => Promise<unknown>
  /** The rows of the goals. */
  children: ReactNode
  empty: boolean
}

/** What the week is about: its goals, a line to add one, and how much of the week is done. */
export function WeekGoals({ done, total, onAdd, children, empty }: Props) {
  const { t } = useTranslation()
  const [title, setTitle] = useState('')
  const [saving, setSaving] = useState(false)

  const add = async (e: FormEvent) => {
    e.preventDefault()
    if (!title.trim() || saving) return
    setSaving(true)
    try {
      await onAdd(title.trim())
      setTitle('')
    } catch {
      // The page shows the error; the text stays for another try.
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <h2 className="flex items-center gap-2.5 text-lg font-medium">
          <Target size={20} strokeWidth={1.75} className="text-accent" aria-hidden />
          {t('tasks.week.goals')}
        </h2>
        {total > 0 && (
          <div className="flex items-center gap-3 text-sm">
            <span>{t('tasks.week.progress', { done, total })}</span>
            <span className="h-1.5 w-32 rounded-full bg-white" aria-hidden>
              <span
                className="block h-1.5 rounded-full bg-heat-3"
                style={{ width: `${(done / total) * 100}%` }}
              />
            </span>
          </div>
        )}
      </div>
      {empty ? (
        <p className="text-sm">{t('tasks.week.empty')}</p>
      ) : (
        <div className="grid gap-1.5 md:grid-cols-2 xl:grid-cols-3">{children}</div>
      )}
      <form onSubmit={add} className="flex max-w-md gap-2">
        <Input
          aria-label={t('tasks.week.add')}
          placeholder={t('tasks.week.add')}
          value={title}
          maxLength={200}
          onChange={(e) => setTitle(e.target.value)}
        />
        <Button
          type="submit"
          aria-label={t('tasks.week.addButton')}
          disabled={!title.trim() || saving}
        >
          <Plus size={16} aria-hidden />
        </Button>
      </form>
    </div>
  )
}
