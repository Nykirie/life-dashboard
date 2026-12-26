import { TrendingUp } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { LineChart } from '@/components/charts/LineChart'
import { Card } from '@/components/ui/Card'
import { Chip } from '@/components/ui/Chip'
import { Select } from '@/components/ui/Field'
import { formatDay } from '@/features/tasks/dates'
import { formatNumber } from '@/lib/numbers'
import { useDateLocale } from '@/lib/useDateLocale'
import type { ExerciseProgress } from './api'

const MEASURES = ['weight', 'volume'] as const

/** The heaviest weight or the volume of one exercise over time (BR-FIT-3). */
export function ProgressCard({ progress }: { progress: ExerciseProgress[] }) {
  const { t, i18n } = useTranslation()
  const locale = useDateLocale()
  const weighted = progress.filter((p) => p.points.some((x) => x.maxWeightKg !== null))
  const [name, setName] = useState('')
  const [measure, setMeasure] = useState<(typeof MEASURES)[number]>('weight')
  const exercise =
    weighted.find((p) => p.name === name) ??
    weighted.toSorted((a, b) => b.points.length - a.points.length)[0]
  if (!exercise) {
    return (
      <Card title={t('fitness.progress')} icon={TrendingUp}>
        <p className="text-sm">{t('fitness.noProgress')}</p>
      </Card>
    )
  }

  const points = exercise.points.flatMap((p) => {
    if (p.maxWeightKg === null) return []
    const value = measure === 'weight' ? p.maxWeightKg : p.volume
    const label = formatDay(p.date, 'd MMM', locale)
    const amount = t('fitness.kg', { value: formatNumber(value, i18n.language) })
    return [{ label, value, title: `${label} · ${amount}` }]
  })

  return (
    <Card title={t('fitness.progress')} icon={TrendingUp}>
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Select
            aria-label={t('fitness.exercise')}
            className="!w-auto max-w-full"
            value={exercise.name}
            onChange={(e) => setName(e.target.value)}
          >
            {weighted.map((p) => (
              <option key={p.name}>{p.name}</option>
            ))}
          </Select>
          {MEASURES.map((m) => (
            <Chip key={m} on={measure === m} onClick={() => setMeasure(m)}>
              {t(`fitness.measure.${m}`)}
            </Chip>
          ))}
        </div>
        <LineChart
          points={points}
          label={`${exercise.name}, ${t(`fitness.measure.${measure}`)}: ${points.map((p) => p.title).join('; ')}`}
        />
        {measure === 'volume' && <p className="text-xs text-muted">{t('fitness.volumeHint')}</p>}
      </div>
    </Card>
  )
}
