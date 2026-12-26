import { useTranslation } from 'react-i18next'
import { AmountBar } from '@/components/charts/AmountBar'
import { formatNumber } from '@/lib/numbers'
import { MACROS } from './api'
import type { Macros } from './api'

/** What was eaten, next to the targets when there are some. */
export function MacroBars({ eaten, targets }: { eaten: Macros; targets: Macros | null }) {
  const { t, i18n } = useTranslation()
  return (
    <div className="flex flex-1 flex-col justify-around gap-3">
      {MACROS.map((key) => {
        const target = targets?.[key] ?? null
        const unit = t(key === 'calories' ? 'meals.kcal' : 'meals.g')
        const done = formatNumber(eaten[key] ?? 0, i18n.language)
        return (
          <AmountBar
            key={key}
            label={t(`meals.names.${key}`)}
            text={
              target === null
                ? `${done} ${unit}`
                : t('meals.ofTarget', { done, target: formatNumber(target, i18n.language), unit })
            }
            value={eaten[key] ?? 0}
            target={target}
          />
        )
      })}
    </div>
  )
}
