import {
  Archive,
  ArrowLeft,
  CalendarRange,
  ChartNoAxesColumn,
  Pencil,
  RotateCcw,
} from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router-dom'
import { Heatmap } from '@/components/charts/Heatmap'
import { PercentColumns } from '@/components/charts/PercentBars'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ErrorNote } from '@/components/ui/ErrorNote'
import type { Me } from '@/features/auth/api'
import { useMe } from '@/features/auth/useMe'
import { formatDay } from '@/features/tasks/dates'
import { useDateLocale } from '@/lib/useDateLocale'
import { useToday } from '@/lib/useToday'
import { HabitForm } from './HabitForm'
import { useHabitMutations, useHabitStats } from './hooks'
import { frequencyLabel, habitLabel } from './labels'

function DetailContent({ me, id }: { me: Me; id: string }) {
  const { t } = useTranslation()
  const locale = useDateLocale()
  const today = useToday(me.timeZone)
  const { data, isPending, error } = useHabitStats(id)
  const { archive, restore } = useHabitMutations()
  const [editing, setEditing] = useState(false)

  if (isPending) return <p>{t('common.loading')}</p>
  if (error) return <ErrorNote error={error} />

  const { habit } = data
  const percent = (value: number | null) => (value === null ? '—' : `${value}%`)
  const numbers = [
    { label: t('habits.currentStreak'), value: data.currentStreak },
    { label: t('habits.longestStreak'), value: data.longestStreak },
    { label: t('habits.lastDays', { count: 7 }), value: percent(data.rate7) },
    { label: t('habits.lastDays', { count: 30 }), value: percent(data.rate30) },
    { label: t('habits.lastDays', { count: 365 }), value: percent(data.rate365) },
  ]
  const doneCount = data.heatmap.filter((d) => d.done).length

  return (
    <div className="space-y-5">
      <Link to="/habits" className="inline-flex items-center gap-1 text-sm hover:underline">
        <ArrowLeft size={16} aria-hidden /> {t('habits.back')}
      </Link>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl">
            <span aria-hidden>{habit.icon}</span> {habitLabel(t, habit)}
          </h2>
          <p className="text-sm text-muted">
            {frequencyLabel(t, habit)}
            {habit.archivedAt && ` · ${t('habits.archived')}`}
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="secondary"
            className="inline-flex items-center gap-1"
            onClick={() => setEditing(true)}
          >
            <Pencil size={15} aria-hidden /> {t('habits.editAction')}
          </Button>
          {habit.archivedAt ? (
            <Button
              variant="secondary"
              className="inline-flex items-center gap-1"
              onClick={() => restore.mutate(id)}
            >
              <RotateCcw size={15} aria-hidden /> {t('habits.restoreAction')}
            </Button>
          ) : (
            <Button
              variant="secondary"
              className="inline-flex items-center gap-1"
              onClick={() => archive.mutate(id)}
            >
              <Archive size={15} aria-hidden /> {t('habits.archiveAction')}
            </Button>
          )}
        </div>
      </div>
      <ErrorNote error={archive.error ?? restore.error} />

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {numbers.map((n) => (
          <div
            key={n.label}
            className="flex flex-col-reverse rounded-2xl border border-line bg-white p-4"
          >
            <dt className="text-xs text-muted">{n.label}</dt>
            <dd className="font-display text-2xl">{n.value}</dd>
          </div>
        ))}
      </dl>

      <Card title={t('habits.last12Months')} icon={CalendarRange}>
        <Heatmap
          days={data.heatmap.map((d) => ({
            date: d.date,
            level: d.done ? 4 : 0,
            detail: t(d.done ? 'habits.done' : 'habits.notDone'),
          }))}
          weekStart={me.weekStart}
          focusDate={today}
          scale={false}
          summary={t('habits.heatmapSummary', { count: doneCount })}
        />
      </Card>
      <Card title={t('habits.byMonth')} icon={ChartNoAxesColumn}>
        <PercentColumns
          bars={data.monthlyRates.map((m) => ({
            id: m.month,
            label: formatDay(`${m.month}-01`, 'LLL', locale),
            value: m.rate,
          }))}
        />
      </Card>
      {editing && <HabitForm habit={habit} today={today} onClose={() => setEditing(false)} />}
    </div>
  )
}

export default function HabitDetailPage() {
  const { id } = useParams()
  const { data: me } = useMe()
  return me && id ? <DetailContent key={id} me={me} id={id} /> : null
}
