import { Target } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { AmountBar } from '@/components/charts/AmountBar'
import { Card } from '@/components/ui/Card'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { FitList } from '@/components/ui/FitList'
import type { Goal } from './api'
import { useGoals, useStepMutations } from './hooks'

/** One goal on the home screen: how far it is and what comes next. */
function NextStep({ goal }: { goal: Goal }) {
  const { t } = useTranslation()
  const { toggle } = useStepMutations()
  const { title, steps } = goal
  const done = steps.filter((s) => s.done).length
  const next = steps.find((s) => !s.done)
  return (
    <li data-fit className="min-w-0 space-y-1">
      <AmountBar
        label={title}
        text={steps.length > 0 ? t('goals.stepsShort', { done, total: steps.length }) : ''}
        value={done}
        target={steps.length || null}
      />
      {next ? (
        <div>
          <span className="sr-only">{t('goals.next')}</span>
          <label className="flex cursor-pointer items-start gap-2 text-sm">
            <input
              type="checkbox"
              className="mt-0.5 size-4 shrink-0"
              checked={false}
              disabled={toggle.isPending}
              onChange={() => toggle.mutate(next)}
            />
            <span className="min-w-0 break-words">{next.text}</span>
          </label>
        </div>
      ) : (
        <p className="text-sm text-muted">
          {t(steps.length > 0 ? 'goals.allStepsDone' : 'goals.noSteps')}
        </p>
      )}
      <ErrorNote error={toggle.error} />
    </li>
  )
}

/** The nearest active goals on the home screen. */
export function GoalsCard() {
  const { t } = useTranslation()
  const { data, error } = useGoals()
  const active = data?.filter((g) => g.completedAt === null)
  return (
    <Card
      title={t('nav.goals')}
      icon={Target}
      className="flex flex-1 flex-col"
      action={
        <Link to="/goals" className="shrink-0 text-sm text-muted hover:underline">
          {t('goals.open')}
        </Link>
      }
    >
      <ErrorNote error={error} />
      {active?.length === 0 && <p className="text-sm text-muted">{t('goals.empty')}</p>}
      <FitList
        fill
        more={(count) => (
          <>
            <span>{t('dashboard.more', { count })}</span>
            <Link to="/goals" className="underline">
              {t('goals.openForMore')}
            </Link>
          </>
        )}
      >
        <ul
          className={`flex grow flex-col gap-3 ${active && active.length > 3 ? 'justify-between' : ''}`}
        >
          {active?.map((goal) => (
            <NextStep key={goal.id} goal={goal} />
          ))}
        </ul>
      </FitList>
    </Card>
  )
}
