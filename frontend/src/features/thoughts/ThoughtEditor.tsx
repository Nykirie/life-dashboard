import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { useThoughtMutations } from './hooks'

interface Props {
  date: string
  initial: string
  onDone?: () => void
  /** A low field with the button beside it. */
  short?: boolean
}

export function ThoughtEditor({ date, initial, onDone, short }: Props) {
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
      <div className={`flex flex-1 gap-2 ${short ? '' : 'flex-col'}`}>
        <textarea
          aria-label={t('thoughts.label')}
          placeholder={t('thoughts.placeholder')}
          value={text}
          maxLength={1000}
          rows={short ? 2 : 3}
          onChange={(e) => setText(e.target.value)}
          className={`w-full flex-1 rounded-xl border border-line bg-white text-sm focus-visible:outline-2 focus-visible:outline-accent ${short ? 'min-h-15 resize-none px-3 py-2' : 'min-h-20 resize-y p-3'}`}
        />
        <div className={`flex gap-2 ${short ? 'flex-col' : ''}`}>
          <Button type="submit" disabled={unchanged || save.isPending}>
            {t('common.save')}
          </Button>
          {onDone && (
            <Button type="button" variant="secondary" onClick={onDone}>
              {t('common.cancel')}
            </Button>
          )}
        </div>
      </div>
      <ErrorNote error={save.error} />
    </form>
  )
}
