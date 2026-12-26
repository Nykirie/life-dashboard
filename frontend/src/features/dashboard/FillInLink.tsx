import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'

/** Shown where a day can only be looked at, because the user locked the past days. */
export function FillInLink() {
  const { t } = useTranslation()
  return (
    <Link to="/" className="shrink-0 text-sm text-muted hover:underline">
      {t('dashboard.fillIn')}
    </Link>
  )
}
