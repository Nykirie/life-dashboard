import { useTranslation } from 'react-i18next'
import { Button } from './Button'

interface Props {
  /** Says what is saved, e.g. "Save meal". */
  save: string
  busy: boolean
  onCancel: () => void
}

/** Save and cancel at the end of a form. */
export function FormActions({ save, busy, onCancel }: Props) {
  const { t } = useTranslation()
  return (
    <div className="flex gap-2">
      <Button type="submit" disabled={busy}>
        {save}
      </Button>
      <Button type="button" variant="secondary" onClick={onCancel}>
        {t('common.cancel')}
      </Button>
    </div>
  )
}
