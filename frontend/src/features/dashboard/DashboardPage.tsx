import { Moon, Smile, Sun } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { ProgressRing } from '@/components/charts/ProgressRing'
import { Card } from '@/components/ui/Card'
import { ErrorNote } from '@/components/ui/ErrorNote'
import type { Me } from '@/features/auth/api'
import { useMe } from '@/features/auth/useMe'
import { ChallengesCard } from '@/features/challenges/ChallengesCard'
import { MoneyCard } from '@/features/finance/MoneyCard'
import { GoalsCard } from '@/features/goals/GoalsCard'
import { WeekStrip } from '@/features/habits/WeekStrip'
import { MealsToday } from '@/features/meals/MealsToday'
import { MoodPicker } from '@/features/mood/MoodPicker'
import { ReflectionPrompt } from '@/features/reflections/ReflectionPrompt'
import { ReviewPrompt } from '@/features/review/ReviewPrompt'
import { ThoughtToday } from '@/features/thoughts/ThoughtToday'
import { formatDay } from '@/features/tasks/dates'
import { useDateLocale } from '@/lib/useDateLocale'
import { useHour, useToday } from '@/lib/useToday'
import { HomeBanner } from './HomeBanner'
import { MyDay } from './MyDay'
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
  const TimeOfDay = hour >= 6 && hour < 18 ? Sun : Moon

  return (
    <div className="space-y-5">
      <HomeBanner board={has('vision')} />
      <header className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <span className="hidden size-14 shrink-0 items-center justify-center rounded-full border border-line bg-white text-amber-600 shadow-xs sm:flex">
          <TimeOfDay size={26} strokeWidth={1.5} aria-hidden />
        </span>
        <div className="min-w-60 flex-1">
          <p className="text-xl font-medium md:text-2xl">
            {t(greetingKey(hour), { name: me.displayName })}
          </p>
          <p className="mt-0.5 text-muted">{formatDay(today, 'EEEE, d MMMM yyyy', locale)}</p>
        </div>
        {data && has('habits') && data.habits.length > 0 && (
          <WeekStrip
            today={today}
            weekStart={me.weekStart}
            dailyHabits={data.habitProgress.total}
          />
        )}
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
        <>
          <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
            {has('tasks') && <TodayTasks data={data} weekStart={me.weekStart} />}
            {(has('habits') || has('fitness') || has('finance')) && (
              <div className="flex min-w-0 flex-col gap-5">
                {(has('habits') || has('fitness')) && <MyDay data={data} has={has} />}
                {has('finance') && <MoneyCard today={today} value={data.money} />}
              </div>
            )}
            {(has('meals') || has('mood') || has('thoughts')) && (
              <div className="flex min-w-0 flex-col gap-5 lg:max-xl:col-span-2 lg:max-xl:grid lg:max-xl:grid-cols-2">
                {has('meals') && <MealsToday date={today} />}
                {(has('mood') || has('thoughts')) && (
                  <Card
                    title={t('mood.howWasIt')}
                    icon={Smile}
                    className="flex flex-1 flex-col"
                    action={
                      has('mood') && (
                        <Link to="/mood" className="shrink-0 text-sm text-muted hover:underline">
                          {t('mood.openYear')}
                        </Link>
                      )
                    }
                  >
                    <div className="flex flex-1 flex-col gap-4">
                      {has('mood') && <MoodPicker date={today} value={data.mood} />}
                      {has('thoughts') && <ThoughtToday date={today} thought={data.thought} />}
                    </div>
                  </Card>
                )}
              </div>
            )}
          </div>
          <div className="grid gap-5 xl:grid-cols-3">
            {has('challenges') && (
              <div className={`grid min-w-0 ${data.challenges.length > 1 ? 'xl:col-span-3' : ''}`}>
                <ChallengesCard
                  challenges={data.challenges}
                  today={today}
                  listedKeys={
                    has('habits') ? data.habits.flatMap((h) => h.habit.systemKey ?? []) : []
                  }
                />
              </div>
            )}
            {has('goals') && (
              <div
                className={`grid min-w-0 ${has('challenges') && data.challenges.length < 2 ? 'xl:col-span-2' : 'xl:col-span-3'}`}
              >
                <GoalsCard />
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}

export default function DashboardPage() {
  const { data: me } = useMe()
  return me ? <DashboardContent me={me} /> : null
}
