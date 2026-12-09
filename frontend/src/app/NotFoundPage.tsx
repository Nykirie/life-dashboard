import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  const { t } = useTranslation()
  return (
    <div className="space-y-2">
      <h2 className="text-lg font-semibold">{t('notFound.title')}</h2>
      <Link to="/" className="underline">
        {t('notFound.back')}
      </Link>
    </div>
  )
}
