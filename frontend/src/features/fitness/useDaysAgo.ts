import { useTranslation } from 'react-i18next'

/** "today", "yesterday", "5 days ago". */
export function useDaysAgo() {
  const { i18n } = useTranslation()
  const words = new Intl.RelativeTimeFormat(i18n.language, { numeric: 'auto' })
  return (days: number) => words.format(-days, 'day')
}
