import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { Chip } from '@/components/ui/Chip'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { ErrorNote } from '@/components/ui/ErrorNote'
import type { Me } from '@/features/auth/api'
import { useMe } from '@/features/auth/useMe'
import { HabitForm } from '@/features/habits/HabitForm'
import { TaskDrawer } from '@/features/tasks/TaskDrawer'
import { useCategories } from '@/features/tasks/hooks'
import { useToday } from '@/lib/useToday'
import { GoalCard } from './GoalCard'
import { GoalForm } from './GoalForm'
import { StepForm } from './StepForm'
import type { Goal, GoalStep } from './api'
import { useGoalMutations, useGoals, useStepMutations } from './hooks'
import { tagLabel } from './tags'

const STATUSES = ['active', 'completed', 'all'] as const
type Status = (typeof STATUSES)[number]

const hasStatus = (goal: Goal, status: Status) =>
  status === 'all' || (goal.completedAt !== null) === (status === 'completed')

const MAX_TASK_TITLE = 200
const MAX_HABIT_NAME = 80

/** The drawer or dialog about a step; only one at a time. */
type OpenStep =
  | { kind: 'form'; goal: Goal; step?: GoalStep; group?: string | null }
  | { kind: 'delete' | 'task' | 'habit'; step: GoalStep }

function TaskFromStep({
  step,
  today,
  onClose,
}: {
  step: GoalStep
  today: string
  onClose: () => void
}) {
  const { data: categories = [] } = useCategories('TASK')
  return (
    <TaskDrawer
      defaults={{ title: step.text.slice(0, MAX_TASK_TITLE), horizon: 'DAY', plannedDate: today }}
      categories={categories}
      onClose={onClose}
    />
  )
}

function GoalsContent({ me }: { me: Me }) {
  const { t } = useTranslation()
  const today = useToday(me.timeZone)
  const { data: goals = [], isPending, error } = useGoals()
  const { setCompleted, remove } = useGoalMutations()
  const [status, setStatus] = useState<Status>('active')
  const [chosenTag, setTag] = useState<string | null>(null)
  const [form, setForm] = useState<{ goal?: Goal } | null>(null)
  const [deleting, setDeleting] = useState<Goal | null>(null)

  const [openStep, setOpenStep] = useState<OpenStep | null>(null)
  const closeStep = () => setOpenStep(null)
  const steps = useStepMutations()
  const has = (module: string) => me.enabledModules.includes(module)
  const stepActions = (goal: Goal) => ({
    onAdd: (group: string | null) => setOpenStep({ kind: 'form', goal, group }),
    onToggle: (step: GoalStep) => steps.toggle.mutate(step),
    onEdit: (step: GoalStep) => setOpenStep({ kind: 'form', goal, step }),
    onDelete: (step: GoalStep) => setOpenStep({ kind: 'delete', step }),
    onMakeTask: has('tasks') ? (step: GoalStep) => setOpenStep({ kind: 'task', step }) : undefined,
    onMakeHabit: has('habits')
      ? (step: GoalStep) => setOpenStep({ kind: 'habit', step })
      : undefined,
  })

  const usedTags = goals.map((g) => g.tags)
  const tags = [...new Set(usedTags.flat())].toSorted()
  // The filter goes away together with the last goal that has the tag.
  const tag = chosenTag && tags.includes(chosenTag) ? chosenTag : null
  const visible = goals.filter((g) => hasStatus(g, status) && (!tag || g.tags.includes(tag)))
  const done = goals.filter((g) => g.completedAt).length

  return (
    <div className="space-y-5">
      {goals.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-medium text-lg">
            {t('goals.progress', { done, total: goals.length })}
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 md:justify-end">
            <div role="group" aria-label={t('goals.filterStatus')} className="flex flex-wrap gap-2">
              {STATUSES.map((s) => (
                <Chip key={s} on={status === s} onClick={() => setStatus(s)}>
                  {t(`goals.status.${s}`)} {goals.filter((g) => hasStatus(g, s)).length}
                </Chip>
              ))}
            </div>
            {tags.length > 0 && (
              <div role="group" aria-label={t('goals.filterTag')} className="flex flex-wrap gap-2">
                {tags.map((x) => (
                  <Chip key={x} on={tag === x} onClick={() => setTag(tag === x ? null : x)}>
                    {tagLabel(t, x)}
                  </Chip>
                ))}
              </div>
            )}
            <Button className="inline-flex items-center gap-1" onClick={() => setForm({})}>
              <Plus size={16} aria-hidden /> {t('goals.new')}
            </Button>
          </div>
        </div>
      )}

      <ErrorNote
        error={
          error ?? setCompleted.error ?? remove.error ?? steps.toggle.error ?? steps.remove.error
        }
      />
      {isPending ? (
        <p>{t('common.loading')}</p>
      ) : visible.length === 0 ? (
        !error && (
          <div className="rounded-2xl border border-dashed border-line bg-white p-8 text-center text-sm">
            <p>{t(goals.length === 0 ? 'goals.empty' : 'goals.noMatch')}</p>
            {goals.length === 0 && (
              <Button className="mt-4 inline-flex items-center gap-1" onClick={() => setForm({})}>
                <Plus size={16} aria-hidden /> {t('goals.new')}
              </Button>
            )}
          </div>
        )
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((goal) => (
            <GoalCard
              key={goal.id}
              goal={goal}
              today={today}
              busy={setCompleted.isPending}
              steps={stepActions(goal)}
              onSetCompleted={(completed) => setCompleted.mutate({ id: goal.id, completed })}
              onEdit={() => setForm({ goal })}
              onDelete={() => setDeleting(goal)}
            />
          ))}
        </ul>
      )}

      {form && <GoalForm goal={form.goal} usedTags={usedTags} onClose={() => setForm(null)} />}
      {openStep?.kind === 'form' && <StepForm {...openStep} onClose={closeStep} />}
      {openStep?.kind === 'task' && (
        <TaskFromStep step={openStep.step} today={today} onClose={closeStep} />
      )}
      {openStep?.kind === 'habit' && (
        <HabitForm
          initialName={openStep.step.text.slice(0, MAX_HABIT_NAME)}
          today={today}
          onClose={closeStep}
        />
      )}
      {openStep?.kind === 'delete' && (
        <ConfirmDialog
          title={t('goals.step.deleteTitle')}
          message={t('goals.step.deleteBody', { title: openStep.step.text })}
          confirmLabel={t('common.delete')}
          busy={steps.remove.isPending}
          onCancel={closeStep}
          onConfirm={() => steps.remove.mutate(openStep.step.id, { onSettled: closeStep })}
        />
      )}
      {deleting && (
        <ConfirmDialog
          title={t('goals.deleteTitle')}
          message={t('goals.deleteBody', { title: deleting.title })}
          confirmLabel={t('common.delete')}
          busy={remove.isPending}
          onCancel={() => setDeleting(null)}
          onConfirm={() => remove.mutate(deleting.id, { onSettled: () => setDeleting(null) })}
        />
      )}
    </div>
  )
}

export default function GoalsPage() {
  const { data: me } = useMe()
  return me ? <GoalsContent me={me} /> : null
}
