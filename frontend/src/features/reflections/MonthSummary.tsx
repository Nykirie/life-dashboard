import { ChartNoAxesColumn, Check } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { PercentBars } from '@/components/charts/PercentBars'
import { Card } from '@/components/ui/Card'
import { habitLabel } from '@/features/habits/labels'
import { formatAverage } from '@/features/mood/average'
import type { Reflection } from './api'

interface Props {
  summary: Reflection['summary']
  enabledModules: string[]
}

/** What the rest of the app remembers about the month, to help with writing. */
export function MonthSummary({ summary, enabledModules }: Props) {
  const { t, i18n } = useTranslation()
  const has = (module: string) => enabledModules.includes(module)
  const numbers = [
    has('tasks') && { key: 'tasksDone', value: String(summary.tasksDone) },
    has('goals') && { key: 'goalsDone', value: String(summary.goalsCompleted.length) },
    has('mood') && {
      key: 'averageMood',
      value: formatAverage(summary.averageMood, i18n.language),
    },
    has('mood') && {
      key: 'averageEnergy',
      value: formatAverage(summary.averageEnergy, i18n.language),
    },
  ].filter((x) => x !== false)

  return (
    <Card title={t('reflections.summary')} icon={ChartNoAxesColumn}>
      <div className="space-y-5">
        <dl className="grid grid-cols-2 gap-4">
          {numbers.map(({ key, value }) => (
            <div key={key} className="flex flex-col-reverse">
              <dt className="text-xs text-muted">{t(`reflections.${key}`)}</dt>
              <dd className="font-display text-2xl">{value}</dd>
            </div>
          ))}
        </dl>
        {has('goals') && summary.goalsCompleted.length > 0 && (
          <ul className="space-y-1 text-sm">
            {summary.goalsCompleted.map((goal) => (
              <li key={goal.id} className="flex gap-2">
                <Check size={16} className="mt-0.5 shrink-0 text-muted" aria-hidden />
                <span className="min-w-0 break-words">{goal.title}</span>
              </li>
            ))}
          </ul>
        )}
        {has('habits') && summary.habitRates.length > 0 && (
          <section aria-label={t('nav.habits')}>
            <PercentBars
              bars={summary.habitRates.map(({ habit, rate }) => ({
                id: habit.id,
                label: `${habit.icon}\u2002${habitLabel(t, habit)}`,
                value: rate,
              }))}
            />
          </section>
        )}
      </div>
    </Card>
  )
}
