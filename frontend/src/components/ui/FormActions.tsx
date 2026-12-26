import { useTranslation } from 'react-i18next'
import { Button } from './Button'

/** Save and cancel at the end of a form. */
export function FormActions({ busy, onCancel }: { busy: boolean; onCancel: () => void }) {
  const { t } = useTranslation()
  return (
    <div className="flex gap-2">
      <Button type="submit" disabled={busy}>
        {t('common.save')}
      </Button>
      <Button type="button" variant="secondary" onClick={onCancel}>
        {t('common.cancel')}
      </Button>
    </div>
  )
}
