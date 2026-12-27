import { useTranslation } from 'react-i18next'
import { AmountBar } from '@/components/charts/AmountBar'
import { ProgressRing } from '@/components/charts/ProgressRing'
import { formatNumber } from '@/lib/numbers'
import { MACROS } from './api'
import type { Macros } from './api'

/** What was eaten: a ring for the calories and a bar for each of the rest. */
export function MacroBars({ eaten, targets }: { eaten: Macros; targets: Macros | null }) {
  const { t, i18n } = useTranslation()
  const number = (value: number) => formatNumber(value, i18n.language)
  const amount = (key: (typeof MACROS)[number]) => {
    const target = targets?.[key] ?? null
    const unit = t(key === 'calories' ? 'meals.kcal' : 'meals.g')
    const done = number(eaten[key] ?? 0)
    return target === null
      ? `${done} ${unit}`
      : t('meals.ofTarget', { done, target: number(target), unit })
  }
  const calories = eaten.calories ?? 0
  const target = targets?.calories ?? null
  const left = (target ?? 0) - calories
  const caption = target === null ? 'kcal' : left < 0 ? 'kcalOver' : 'kcalLeft'

  return (
    <div className="flex flex-1 flex-wrap items-center gap-x-8 gap-y-5">
      <div className="mx-auto flex flex-col items-center gap-2 text-sm">
        <ProgressRing
          done={calories}
          total={target ?? 0}
          size={148}
          label={`${t('meals.names.calories')}: ${amount('calories')}`}
        >
          <span className="text-2xl font-medium tabular-nums">
            {number(target === null ? calories : Math.abs(left))}
          </span>
          <span className="text-xs font-normal text-muted">{t(`meals.${caption}`)}</span>
        </ProgressRing>
        <p>
          {t('meals.names.calories')}
          <span className="ml-2 tabular-nums text-muted">{amount('calories')}</span>
        </p>
      </div>
      <div className="min-w-52 flex-1 space-y-5">
        {MACROS.filter((key) => key !== 'calories').map((key) => (
          <AmountBar
            key={key}
            label={t(`meals.names.${key}`)}
            text={amount(key)}
            value={eaten[key] ?? 0}
            target={targets?.[key] ?? null}
          />
        ))}
      </div>
    </div>
  )
}
