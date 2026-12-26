import { useTranslation } from 'react-i18next'

export default function ComingSoonPage() {
  const { t } = useTranslation()
  return <p className="text-muted">{t('common.comingSoon')}</p>
}
