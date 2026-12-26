import { Target } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { AmountBar } from '@/components/charts/AmountBar'
import { Card } from '@/components/ui/Card'
import { ErrorNote } from '@/components/ui/ErrorNote'
import type { Goal } from './api'
import { useGoals, useStepMutations } from './hooks'

/** Two rows on a wide screen. */
const SHOWN = 6

/** One goal on the home screen: how far it is and what comes next. */
function NextStep({ goal }: { goal: Goal }) {
  const { t } = useTranslation()
  const { toggle } = useStepMutations()
  const { title, steps } = goal
  const done = steps.filter((s) => s.done).length
  const next = steps.find((s) => !s.done)
  return (
    <li className="min-w-0 space-y-2">
      <AmountBar
        label={title}
        text={steps.length > 0 ? t('goals.stepsShort', { done, total: steps.length }) : ''}
        value={done}
        target={steps.length || null}
      />
      {next ? (
        <div>
          <p className="text-xs text-muted">{t('goals.next')}</p>
          <label className="flex cursor-pointer items-start gap-2 py-1 text-sm">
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
export function GoalsCard({ className }: { className?: string }) {
  const { t } = useTranslation()
  const { data, error } = useGoals()
  const active = data?.filter((g) => g.completedAt === null).slice(0, SHOWN)
  return (
    <Card
      title={t('nav.goals')}
      icon={Target}
      className={className}
      action={
        <Link to="/goals" className="shrink-0 text-sm text-muted hover:underline">
          {t('goals.open')}
        </Link>
      }
    >
      <ErrorNote error={error} />
      {active?.length === 0 && <p className="text-sm text-muted">{t('goals.empty')}</p>}
      <ul className="grid gap-x-8 gap-y-5 md:grid-cols-3 lg:max-xl:grid-cols-1">
        {active?.map((goal) => (
          <NextStep key={goal.id} goal={goal} />
        ))}
      </ul>
    </Card>
  )
}
