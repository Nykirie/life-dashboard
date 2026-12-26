import { CheckCheck, Moon, Smile, Sun } from 'lucide-react'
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
import { WeekCard } from '@/features/habits/WeekCard'
import { MoodPicker } from '@/features/mood/MoodPicker'
import { ReflectionPrompt } from '@/features/reflections/ReflectionPrompt'
import { ReviewPrompt } from '@/features/review/ReviewPrompt'
import { ThoughtCard } from '@/features/thoughts/ThoughtCard'
import { formatDay } from '@/features/tasks/dates'
import { useDateLocale } from '@/lib/useDateLocale'
import { useHour, useToday } from '@/lib/useToday'
import { HomeBanner } from './HomeBanner'
import { MiniCalendar } from './MiniCalendar'
import { TodayTasks } from './TodayTasks'
import { useDashboard } from './hooks'
import type { Dashboard } from './types'

/** One column from 1024px; below that its cards join the single list and `order-*` sorts them. */
const COLUMN = 'contents lg:block lg:min-w-0 lg:space-y-5'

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
  // In the shortest column: the first one, unless challenges fill it.
  const thought = data && has('thoughts') && (
    <div className="order-3">
      <ThoughtCard date={today} thought={data.thought} />
    </div>
  )
  const TimeOfDay = hour >= 6 && hour < 18 ? Sun : Moon

  return (
    <div className="space-y-5">
      <HomeBanner />
      <header className="flex items-center gap-4">
        <span className="hidden size-14 shrink-0 items-center justify-center rounded-full border border-line bg-white text-amber-600 shadow-xs sm:flex">
          <TimeOfDay size={26} strokeWidth={1.5} aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xl font-medium md:text-2xl">
            {t(greetingKey(hour), { name: me.displayName })}
          </p>
          <p className="mt-0.5 text-muted">{formatDay(today, 'EEEE, d MMMM yyyy', locale)}</p>
        </div>
        {score && score.total > 0 && (
          <div className="flex items-center gap-3">
            <p className="hidden text-sm text-muted sm:block" aria-hidden>
              {t('dashboard.dayScore', { ...score })}
            </p>
            <ProgressRing {...score} label={t('dashboard.dayScore', { ...score })} />
          </div>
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
        <div className="grid items-start gap-5 lg:grid-cols-2 xl:grid-cols-3">
          <div className={COLUMN}>
            {has('tasks') && <TodayTasks data={data} />}
            {has('challenges') &&
              data.challenges.map((challenge) => (
                <div key={challenge.id} className="order-3">
                  <ChallengeToday challenge={challenge} today={today} />
                </div>
              ))}
            {has('tasks') && (
              <div className="order-4">
                <MiniCalendar today={today} weekStart={me.weekStart} dots={data.monthDots} />
              </div>
            )}
            {data.challenges.length === 0 && thought}
          </div>
          <div className={COLUMN}>
            {has('habits') && (
              <Card
                title={t('dashboard.habits')}
                icon={CheckCheck}
                className="order-1"
                action={
                  <Link to="/habits" className="text-sm text-muted hover:underline">
                    {t('dashboard.openHabits')}
                  </Link>
                }
              >
                <HabitChecklist habits={data.habits} date={today} />
              </Card>
            )}
            {has('finance') && (
              <div className="order-3">
                <MoneyCard today={today} value={data.money} />
              </div>
            )}
            {has('mood') && (
              <Card
                title={t('mood.today')}
                icon={Smile}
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
          <div
            className={`${COLUMN} lg:max-xl:col-span-2 lg:max-xl:grid lg:max-xl:grid-cols-2 lg:max-xl:items-start lg:max-xl:gap-5 lg:max-xl:space-y-0`}
          >
            {has('habits') && data.habits.length > 0 && (
              <div className="order-2">
                <WeekCard
                  today={today}
                  weekStart={me.weekStart}
                  dailyHabits={data.habitProgress.total}
                />
              </div>
            )}
            {has('fitness') && (
              <div className="order-3">
                <BodyCard date={today} day={data.body} workedOut={data.workedOut} />
              </div>
            )}
            {data.challenges.length > 0 && thought}
          </div>
        </div>
      )}
    </div>
  )
}

export default function DashboardPage() {
  const { data: me } = useMe()
  return me ? <DashboardContent me={me} /> : null
}
