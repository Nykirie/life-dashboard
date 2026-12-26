import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { useThoughtMutations } from './hooks'

interface Props {
  date: string
  initial: string
  onDone?: () => void
}

export function ThoughtEditor({ date, initial, onDone }: Props) {
  const { t } = useTranslation()
  const { save } = useThoughtMutations()
  const [text, setText] = useState(initial)
  const unchanged = text.trim() === initial.trim()

  return (
    <form
      className="flex flex-1 flex-col gap-2"
      onSubmit={(e) => {
        e.preventDefault()
        save.mutate({ date, text }, { onSuccess: onDone })
      }}
    >
      <textarea
        aria-label={t('thoughts.label')}
        placeholder={t('thoughts.placeholder')}
        value={text}
        maxLength={1000}
        rows={3}
        onChange={(e) => setText(e.target.value)}
        className="min-h-20 w-full flex-1 resize-y rounded-xl border border-line bg-white p-3 text-sm focus-visible:outline-2 focus-visible:outline-accent"
      />
      <div className="flex gap-2">
        <Button type="submit" disabled={unchanged || save.isPending}>
          {t('common.save')}
        </Button>
        {onDone && (
          <Button type="button" variant="secondary" onClick={onDone}>
            {t('common.cancel')}
          </Button>
        )}
      </div>
      <ErrorNote error={save.error} />
    </form>
  )
}
