import { eachDayOfInterval, format } from 'date-fns'
import { ChevronLeft, ChevronRight, Smile, Zap } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Heatmap } from '@/components/charts/Heatmap'
import type { HeatDay } from '@/components/charts/Heatmap'
import type { HeatLevel } from '@/components/charts/heat'
import { Card } from '@/components/ui/Card'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { Field, Input } from '@/components/ui/Field'
import { IconButton } from '@/components/ui/IconButton'
import type { Me, WeekStart } from '@/features/auth/api'
import { useMe } from '@/features/auth/useMe'
import { useToday } from '@/lib/useToday'
import { MoodPicker } from './MoodPicker'
import { RecentDays } from './RecentDays'
import { SCALES } from './api'
import type { MoodDay, Scale } from './api'
import { average, formatAverage } from './average'
import { useMoodYear } from './hooks'

interface YearProps {
  scale: Scale
  year: number
  entries: MoodDay[]
  focusDate: string
  weekStart: WeekStart
}

function YearOfScale({ scale, year, entries, focusDate, weekStart }: YearProps) {
  const { t, i18n } = useTranslation()
  const days = useMemo<HeatDay[]>(() => {
    const known = new Map(entries.map((e) => [e.date, e[scale]]))
    return eachDayOfInterval({ start: new Date(year, 0, 1), end: new Date(year, 11, 31) }).map(
      (d) => {
        const date = format(d, 'yyyy-MM-dd')
        const rating = known.get(date)
        return {
          date,
          level: rating ? ((rating - 1) as HeatLevel) : null,
          detail: rating ? t(`mood.${scale}.${rating}`) : '—',
        }
      },
    )
  }, [entries, scale, year, t])
  const rated = entries.filter((e) => e[scale] !== null).length
  const mean = formatAverage(average(entries, scale), i18n.language)

  return (
    <Card
      title={t(`mood.${scale}.name`)}
      icon={scale === 'mood' ? Smile : Zap}
      action={
        rated > 0 && (
          <span className="text-sm text-muted">{t('mood.average', { value: mean })}</span>
        )
      }
    >
      <Heatmap
        days={days}
        weekStart={weekStart}
        focusDate={focusDate}
        scaleLabels={[t('mood.low'), t('mood.high')]}
        summary={t('mood.yearSummary', { year, days: rated, value: mean })}
      />
    </Card>
  )
}

function MoodContent({ me }: { me: Me }) {
  const { t } = useTranslation()
  const today = useToday(me.timeZone)
  // null follows today, also past midnight.
  const [picked, setPicked] = useState<string | null>(null)
  const date = picked ?? today
  const year = Number(date.slice(0, 4))
  const { data, isPending, error } = useMoodYear(year)

  const goToYear = (target: number) => {
    const day = `${target}-12-31`
    setPicked(day >= today ? null : day)
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-2">
        <Card title={t('mood.howWasIt')} icon={Smile}>
          <div className="space-y-4">
            <Field label={t('mood.day')}>
              {(p) => (
                <Input
                  {...p}
                  type="date"
                  min="2000-01-01"
                  max={today}
                  value={date}
                  onChange={(e) => {
                    const day = e.target.value
                    if (day >= '2000-01-01' && day <= today) setPicked(day === today ? null : day)
                  }}
                />
              )}
            </Field>
            {data && (
              <MoodPicker
                key={date}
                date={date}
                value={data.find((d) => d.date === date) ?? null}
              />
            )}
          </div>
        </Card>
        <RecentDays
          today={today}
          date={date}
          onPick={(day) => setPicked(day === today ? null : day)}
        />
      </div>

      <div className="flex items-center gap-2">
        <IconButton
          icon={ChevronLeft}
          label={t('habits.year.previous')}
          disabled={year <= 2000}
          onClick={() => goToYear(year - 1)}
        />
        <h2 className="font-medium text-xl">{year}</h2>
        <IconButton
          icon={ChevronRight}
          label={t('habits.year.next')}
          disabled={year >= Number(today.slice(0, 4))}
          onClick={() => goToYear(year + 1)}
        />
      </div>
      <ErrorNote error={error} />
      {isPending && <div className="h-40 animate-pulse rounded-xl bg-soft" />}
      {data &&
        SCALES.map((scale) => (
          <YearOfScale
            key={scale}
            scale={scale}
            year={year}
            entries={data}
            focusDate={date}
            weekStart={me.weekStart}
          />
        ))}
    </div>
  )
}

export default function MoodPage() {
  const { data: me } = useMe()
  return me ? <MoodContent me={me} /> : null
}
