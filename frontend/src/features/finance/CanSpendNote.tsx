import { useTranslation } from 'react-i18next'
import type { CanSpend } from './api'
import { useMoney } from './money'

/** The one number to look at before buying something. */
export function CanSpendNote({ value }: { value: CanSpend | null }) {
  const { t } = useTranslation()
  const money = useMoney()
  if (!value) return <p className="text-sm text-brown-600">{t('finance.needsIncome')}</p>

  const over = value.today < 0
  return (
    <div>
      <p className="text-sm text-brown-600">{t(over ? 'finance.overToday' : 'finance.canSpend')}</p>
      <p className="font-display text-3xl tabular-nums">{money(Math.abs(value.today))}</p>
      <p className="mt-1 text-sm text-brown-600">
        {value.month < 0
          ? t('finance.overMonth', { amount: money(-value.month) })
          : t('finance.leftMonth', { amount: money(value.month), count: value.daysLeft })}
      </p>
    </div>
  )
}
