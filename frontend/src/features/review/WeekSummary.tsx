import { ChartNoAxesColumn } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { PercentBars } from '@/components/charts/PercentBars'
import { Card } from '@/components/ui/Card'
import { useMoney } from '@/features/finance/money'
import { habitLabel } from '@/features/habits/labels'
import { formatNumber } from '@/lib/numbers'
import type { WeeklyReview } from './api'

/** What the rest of the app remembers about the week. */
export function WeekSummary({ summary, enabledModules }: Props) {
  const { t, i18n } = useTranslation()
  const money = useMoney()
  const numbers = [
    { key: 'tasksDone', module: 'tasks' },
    { key: 'workouts', module: 'fitness' },
    { key: 'averageMood', module: 'mood' },
    { key: 'averageEnergy', module: 'mood' },
    { key: 'averageSleepHours', module: 'fitness' },
    { key: 'averageWaterLiters', module: 'fitness' },
    { key: 'stretchMinutes', module: 'fitness' },
    { key: 'spent', module: 'finance' },
    { key: 'noSpendDays', module: 'finance' },
  ] as const

  return (
    <Card title={t('review.summary')} icon={ChartNoAxesColumn}>
      <div className="space-y-5">
        <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {numbers
            .filter(({ module }) => enabledModules.includes(module))
            .map(({ key }) => (
              <div key={key} className="flex flex-col-reverse justify-end">
                <dt className="text-xs text-muted">{t(`review.numbers.${key}`)}</dt>
                <dd className="font-display text-2xl">
                  {key === 'spent' && summary.spent !== null
                    ? money(summary.spent)
                    : formatNumber(summary[key], i18n.language)}
                </dd>
              </div>
            ))}
        </dl>
        {enabledModules.includes('habits') && summary.habitRates.length > 0 && (
          <PercentBars
            bars={summary.habitRates.map(({ habit, rate }) => ({
              id: habit.id,
              label: `${habit.icon}\u2002${habitLabel(t, habit)}`,
              value: rate,
            }))}
          />
        )}
      </div>
    </Card>
  )
}

interface Props {
  summary: WeeklyReview['summary']
  enabledModules: string[]
}
