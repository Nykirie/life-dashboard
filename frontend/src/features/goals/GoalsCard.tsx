import { Plus, Target } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { AmountBar } from '@/components/charts/AmountBar'
import { Card } from '@/components/ui/Card'
import { EmptyNote } from '@/components/ui/EmptyNote'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { FitList } from '@/components/ui/FitList'
import { GoalForm } from './GoalForm'
import { StepForm } from './StepForm'
import type { Goal } from './api'
import { useGoals, useStepMutations } from './hooks'

/** One goal on the home screen: how far it is and what comes next. */
function NextStep({ goal, onAddStep }: { goal: Goal; onAddStep: () => void }) {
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
      ) : steps.length > 0 ? (
        <p className="text-sm text-muted">{t('goals.allStepsDone')}</p>
      ) : (
        <button
          type="button"
          aria-label={t('goals.step.addTo', { name: title })}
          onClick={onAddStep}
          className="inline-flex items-center gap-1 rounded text-sm text-muted underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-accent"
        >
          <Plus size={14} aria-hidden /> {t('goals.step.first')}
        </button>
      )}
      <ErrorNote error={toggle.error} />
    </li>
  )
}

/** The nearest active goals on the home screen. */
export function GoalsCard() {
  const { t } = useTranslation()
  const { data, error } = useGoals()
  const [stepFor, setStepFor] = useState<Goal | null>(null)
  const [creating, setCreating] = useState(false)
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
      {active?.length === 0 && (
        <EmptyNote
          text={t('goals.empty')}
          action={t('goals.new')}
          onAction={() => setCreating(true)}
        />
      )}
      <FitList more={(count) => <Link to="/goals">{t('dashboard.more', { count })}</Link>}>
        <ul
          className={`flex grow flex-col gap-3 ${active && active.length > 3 ? 'justify-between' : ''}`}
        >
          {active?.map((goal) => (
            <NextStep key={goal.id} goal={goal} onAddStep={() => setStepFor(goal)} />
          ))}
        </ul>
      </FitList>
      {stepFor && <StepForm goal={stepFor} onClose={() => setStepFor(null)} />}
      {creating && data && (
        <GoalForm usedTags={data.map((g) => g.tags)} onClose={() => setCreating(false)} />
      )}
    </Card>
  )
}
