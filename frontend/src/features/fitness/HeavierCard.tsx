import { TrendingUp } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Card } from '@/components/ui/Card'
import { formatNumber } from '@/lib/numbers'
import type { ExerciseProgress } from './api'
import { useNames } from './hooks'
import { heavier } from './suggest'

const SHOWN = 5

export function HeavierCard({ progress, from }: { progress: ExerciseProgress[]; from: string }) {
  const { t, i18n } = useTranslation()
  const { show } = useNames()
  const all = heavier(progress, from)
  const number = (value: number) => formatNumber(value, i18n.language)
  return (
    <Card title={t('fitness.heavier')} icon={TrendingUp}>
      {all.length === 0 && <p className="text-sm">{t('fitness.notHeavier')}</p>}
      <ul className="divide-y divide-line text-sm">
        {all.slice(0, SHOWN).map(({ name, before, now }) => (
          <li key={name} className="flex items-baseline justify-between gap-3 py-1.5 first:pt-0">
            <span className="min-w-0 break-words">{show(name)}</span>
            <span className="shrink-0 tabular-nums">
              <span className="text-muted">{number(before)} →</span>{' '}
              <span className="font-medium">{t('fitness.kg', { value: number(now) })}</span>
            </span>
          </li>
        ))}
      </ul>
    </Card>
  )
}
