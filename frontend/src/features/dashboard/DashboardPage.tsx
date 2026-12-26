import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { ProgressRing } from '@/components/charts/ProgressRing'
import { Card } from '@/components/ui/Card'
import { ErrorNote } from '@/components/ui/ErrorNote'
import type { Me } from '@/features/auth/api'
import { useMe } from '@/features/auth/useMe'
import { BodyCard } from '@/features/body/BodyCard'
import { ChallengeToday } from '@/features/challenges/ChallengeToday'
import { MoneyCard } from '@/features/finance/MoneyCard'
import { HabitChecklist } from '@/features/habits/HabitChecklist'
import { YearCard } from '@/features/habits/YearCard'
import { MoodPicker } from '@/features/mood/MoodPicker'
import { ReflectionPrompt } from '@/features/reflections/ReflectionPrompt'
import { ReviewPrompt } from '@/features/review/ReviewPrompt'
import { ThoughtCard } from '@/features/thoughts/ThoughtCard'
import { formatDay } from '@/features/tasks/dates'
import { useDateLocale } from '@/lib/useDateLocale'
import { useHour, useToday } from '@/lib/useToday'
import { MiniCalendar } from './MiniCalendar'
import { TodayTasks } from './TodayTasks'
import { useDashboard } from './hooks'
import type { Dashboard } from './types'

function greetingKey(hour: number) {
  if (hour < 12) return 'dashboard.greeting.morning'
  if (hour < 18) return 'dashboard.greeting.afternoon'
  return 'dashboard.greeting.evening'
}

/** Today's tasks and daily habits together: how much of the day is done. */
function dayScore(data: Dashboard) {
  return {
    done: data.habitProgress.done + data.today.filter((x) => x.status === 'DONE').length,
    total: data.habitProgress.total + data.today.length,
  }
}

function DashboardContent({ me }: { me: Me }) {
  const { t } = useTranslation()
  const locale = useDateLocale()
  const today = useToday(me.timeZone)
  const hour = useHour()
  const { data, isPending, error } = useDashboard(today)
  const has = (module: string) => me.enabledModules.includes(module)
  const score = data ? dayScore(data) : null

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <header className="flex items-center justify-between gap-4">
        <div>
          <p className="font-semibold tracking-tight text-2xl md:text-3xl">
            {t(greetingKey(hour), { name: me.displayName })}
          </p>
          <p className="mt-1 text-muted">{formatDay(today, 'EEEE, d MMMM yyyy', locale)}</p>
        </div>
        {score && score.total > 0 && (
          <ProgressRing {...score} label={t('dashboard.dayScore', { ...score })} />
        )}
      </header>

      {has('review') && <ReviewPrompt today={today} weekStart={me.weekStart} />}
      {has('reflections') && <ReflectionPrompt today={today} />}
      <ErrorNote error={error} />
      {isPending && (
        <div className="grid gap-5 lg:grid-cols-2" aria-label={t('common.loading')} role="status">
          <div className="h-64 animate-pulse rounded-xl bg-soft" />
          <div className="h-64 animate-pulse rounded-xl bg-soft" />
        </div>
      )}
      {data && (
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <div className="contents lg:block lg:space-y-5">
            {has('tasks') && <TodayTasks data={data} />}
            {has('challenges') &&
              data.challenges.map((challenge) => (
                <div key={challenge.id} className="order-3">
                  <ChallengeToday challenge={challenge} today={today} />
                </div>
              ))}
            {has('thoughts') && (
              <div className="order-3">
                <ThoughtCard date={today} thought={data.thought} />
              </div>
            )}
            {has('mood') && (
              <Card
                title={t('mood.today')}
                tint="rose"
                className="order-3"
                action={
                  <Link to="/mood" className="text-sm text-muted hover:underline">
                    {t('mood.openYear')}
                  </Link>
                }
              >
                <MoodPicker date={today} value={data.mood} />
              </Card>
            )}
          </div>
          <div className="contents lg:block lg:space-y-5">
            {has('habits') && (
              <Card
                title={t('dashboard.habits')}
                tint="mint"
                className="order-2"
                action={
                  <Link to="/habits" className="text-sm text-muted hover:underline">
                    {t('dashboard.openHabits')}
                  </Link>
                }
              >
                <HabitChecklist habits={data.habits} date={today} />
              </Card>
            )}
            {has('fitness') && (
              <div className="order-3">
                <BodyCard date={today} day={data.body} workedOut={data.workedOut} />
              </div>
            )}
            {has('finance') && (
              <div className="order-3">
                <MoneyCard today={today} value={data.money} />
              </div>
            )}
            {has('tasks') && (
              <div className="order-4">
                <MiniCalendar today={today} weekStart={me.weekStart} dots={data.monthDots} />
              </div>
            )}
          </div>
        </div>
      )}
      {has('habits') && <YearCard today={today} weekStart={me.weekStart} />}
    </div>
  )
}

export default function DashboardPage() {
  const { data: me } = useMe()
  return me ? <DashboardContent me={me} /> : null
}
