import { useTranslation } from 'react-i18next'

export default function ComingSoonPage() {
  const { t } = useTranslation()
  return <p className="text-brown-600">{t('common.comingSoon')}</p>
}
