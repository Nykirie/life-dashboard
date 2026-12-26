import { addMonths, eachDayOfInterval, endOfMonth, format, parseISO } from 'date-fns'
import {
  CalendarDays,
  CalendarRange,
  ChartNoAxesColumn,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, useSearchParams } from 'react-router-dom'
import { PercentBars } from '@/components/charts/PercentBars'
import { Card } from '@/components/ui/Card'
import { ErrorNote } from '@/components/ui/ErrorNote'
import type { Me } from '@/features/auth/api'
import { useMe } from '@/features/auth/useMe'
import { useDashboard } from '@/features/dashboard/hooks'
import { formatDay } from '@/features/tasks/dates'
import { useDateLocale } from '@/lib/useDateLocale'
import { useToday } from '@/lib/useToday'
import { HabitChecklist, HabitStarterPrompt } from './HabitChecklist'
import { MonthGrid } from './MonthGrid'
import { YearCard } from './YearCard'
import { useHabitMonth, useHabits } from './hooks'
import { habitBar, habitLabel } from './labels'

function HabitsContent({ me }: { me: Me }) {
  const { t } = useTranslation()
  const locale = useDateLocale()
  const today = useToday(me.timeZone)
  const [params, setParams] = useSearchParams()
  const requested = params.get('month')
  const current = today.slice(0, 7)
  const month =
    requested && /^\d{4}-(0[1-9]|1[0-2])$/.test(requested) && requested < current
      ? requested
      : current
  const firstDay = `${month}-01`

  const habits = useHabits()
  const monthQuery = useHabitMonth(month)
  const dashboard = useDashboard(today)
  const data = monthQuery.data

  const go = (delta: 1 | -1) =>
    setParams({ month: format(addMonths(parseISO(firstDay), delta), 'yyyy-MM') })
  const days = eachDayOfInterval({
    start: parseISO(firstDay),
    end: endOfMonth(parseISO(firstDay)),
  }).map((d) => format(d, 'yyyy-MM-dd'))

  /** The month is counted from the day the first habit began. */
  const firstStart = data?.habits.map((r) => r.habit.startDate).toSorted()[0]
  const countedFrom = firstStart && firstStart > firstDay ? firstStart : firstDay

  if (habits.data?.length === 0) return <HabitStarterPrompt />

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label={t('habits.previousMonth')}
            onClick={() => go(-1)}
            className="rounded p-1.5 hover:bg-soft"
          >
            <ChevronLeft size={18} aria-hidden />
          </button>
          <span className="min-w-36 text-center font-medium text-lg" aria-live="polite">
            {formatDay(firstDay, 'LLLL yyyy', locale)}
          </span>
          <button
            type="button"
            aria-label={t('habits.nextMonth')}
            disabled={month === current}
            onClick={() => go(1)}
            className="rounded p-1.5 hover:bg-soft disabled:opacity-30"
          >
            <ChevronRight size={18} aria-hidden />
          </button>
        </div>
        <Link
          to="/habits/manage"
          className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-3 py-2 text-sm hover:bg-soft"
        >
          <SlidersHorizontal size={16} aria-hidden /> {t('habits.manage')}
        </Link>
      </div>

      <ErrorNote error={monthQuery.error ?? dashboard.error ?? habits.error} />

      <div className="grid gap-5 lg:grid-cols-2">
        <Card title={t('habits.today')} icon={CheckCheck}>
          {dashboard.data ? (
            <HabitChecklist habits={dashboard.data.habits} date={today} />
          ) : (
            <p>{t('common.loading')}</p>
          )}
        </Card>
        {data && data.habits.length > 0 && (
          <Card title={t('habits.monthlySummary')} icon={ChartNoAxesColumn}>
            <p className="mb-3 text-xs text-muted">
              {t('habits.monthlyHint', {
                from: formatDay(countedFrom, 'd MMMM', locale),
                to: formatDay(days[days.length - 1], 'd MMMM', locale),
                count: days.length - days.indexOf(countedFrom),
              })}
            </p>
            <PercentBars
              bars={[
                { id: 'overall', label: t('habits.overall'), value: data.overallRate },
                ...data.habits.map((r) => habitBar(t, { ...r, rate: r.monthRate })),
              ]}
            />
          </Card>
        )}
      </div>

      <Card title={t('habits.monthGrid')} icon={CalendarDays}>
        {data ? (
          data.habits.length === 0 ? (
            <p className="text-sm">{t('habits.emptyMonth')}</p>
          ) : (
            <>
              <MonthGrid rows={data.habits} days={days} today={today} />
              <p className="mt-3 text-xs text-muted">{t('habits.forgiven')}</p>
            </>
          )
        ) : (
          <p>{t('common.loading')}</p>
        )}
      </Card>

      <YearCard today={today} weekStart={me.weekStart} />

      {data && data.habits.length > 0 && (
        <Card title={t('habits.weeklySummary')} icon={CalendarRange}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-xs text-muted">
                <tr>
                  <th scope="col" className="pb-1 text-left font-medium">
                    {t('habits.habit')}
                  </th>
                  {data.weeks.map((w) => (
                    <th
                      key={w.start}
                      scope="col"
                      className="whitespace-nowrap px-2 pb-1 font-medium tabular-nums"
                    >
                      {Number(w.start.slice(8))}–{Number(w.end.slice(8))}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.habits.map(({ habit }) => (
                  <tr key={habit.id} className="border-t border-line">
                    <th scope="row" className="py-1.5 pr-2 text-left font-normal">
                      {habitLabel(t, habit)}
                    </th>
                    {data.weeks.map((w) => {
                      const rate = w.rates[habit.id] ?? null
                      return (
                        <td key={w.start} className="px-2 text-center tabular-nums">
                          {rate === null ? '—' : `${rate}%`}
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  )
}

export default function HabitsPage() {
  const { data: me } = useMe()
  return me ? <HabitsContent me={me} /> : null
}
