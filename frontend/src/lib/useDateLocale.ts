import { bg, enUS } from 'date-fns/locale'
import type { Locale } from 'date-fns'
import { useTranslation } from 'react-i18next'

export function useDateLocale(): Locale {
  const { i18n } = useTranslation()
  return i18n.language === 'bg' ? bg : enUS
}
