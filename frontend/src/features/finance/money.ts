import { useTranslation } from 'react-i18next'
import { useMe } from '@/features/auth/useMe'

/** Whole amounts without decimals, others with two. */
export const formatMoney = (value: number, currency: string, language: string): string =>
  new Intl.NumberFormat(language, {
    style: 'currency',
    currency,
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(value)

/** Writes amounts in the user's currency and language. */
export function useMoney() {
  const { i18n } = useTranslation()
  const { data: me } = useMe()
  return (value: number) => formatMoney(value, me?.currency ?? 'EUR', i18n.language)
}

/** Change against an earlier amount in whole percent; null when there is nothing to compare with. */
export const changePercent = (now: number, before: number): number | null =>
  before === 0 ? null : Math.round(((now - before) / before) * 100)
