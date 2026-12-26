import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { ErrorNote } from '@/components/ui/ErrorNote'
import type { Me } from '@/features/auth/api'
import { useMe } from '@/features/auth/useMe'
import { VisionBoard } from '@/features/vision/VisionBoard'
import { useToday } from '@/lib/useToday'
import { GoalCard } from './GoalCard'
import { GoalForm } from './GoalForm'
import type { Goal } from './api'
import { useGoalMutations, useGoals } from './hooks'
import { tagLabel } from './tags'

const STATUSES = ['active', 'completed', 'all'] as const
type Status = (typeof STATUSES)[number]

const hasStatus = (goal: Goal, status: Status) =>
  status === 'all' || (goal.completedAt !== null) === (status === 'completed')

const chip = (on: boolean) =>
  `rounded-full border px-3 py-1 text-sm focus-visible:outline-2 focus-visible:outline-brown-600 ${
    on ? 'border-brown-600 bg-brown-600 text-white' : 'border-sand-200 bg-white hover:bg-sand-100'
  }`

function GoalsContent({ me }: { me: Me }) {
  const { t } = useTranslation()
  const today = useToday(me.timeZone)
  const { data: goals = [], isPending, error } = useGoals()
  const { setCompleted, remove } = useGoalMutations()
  const [status, setStatus] = useState<Status>('active')
  const [chosenTag, setTag] = useState<string | null>(null)
  const [form, setForm] = useState<{ goal?: Goal } | null>(null)
  const [deleting, setDeleting] = useState<Goal | null>(null)

  const usedTags = goals.map((g) => g.tags)
  const tags = [...new Set(usedTags.flat())].toSorted()
  // The filter goes away together with the last goal that has the tag.
  const tag = chosenTag && tags.includes(chosenTag) ? chosenTag : null
  const visible = goals.filter((g) => hasStatus(g, status) && (!tag || g.tags.includes(tag)))
  const done = goals.filter((g) => g.completedAt).length

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      {me.enabledModules.includes('vision') && <VisionBoard />}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-display text-lg">
          {goals.length > 0 && t('goals.progress', { done, total: goals.length })}
        </p>
        <Button className="inline-flex items-center gap-1" onClick={() => setForm({})}>
          <Plus size={16} aria-hidden /> {t('goals.new')}
        </Button>
      </div>

      {goals.length > 0 && (
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          <div role="group" aria-label={t('goals.filterStatus')} className="flex flex-wrap gap-2">
            {STATUSES.map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={status === s}
                onClick={() => setStatus(s)}
                className={chip(status === s)}
              >
                {t(`goals.status.${s}`)} {goals.filter((g) => hasStatus(g, s)).length}
              </button>
            ))}
          </div>
          {tags.length > 0 && (
            <div role="group" aria-label={t('goals.filterTag')} className="flex flex-wrap gap-2">
              {tags.map((x) => (
                <button
                  key={x}
                  type="button"
                  aria-pressed={tag === x}
                  onClick={() => setTag(tag === x ? null : x)}
                  className={chip(tag === x)}
                >
                  {tagLabel(t, x)}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <ErrorNote error={error ?? setCompleted.error ?? remove.error} />
      {isPending ? (
        <p>{t('common.loading')}</p>
      ) : visible.length === 0 ? (
        !error && (
          <p className="rounded-xl border border-dashed border-sand-200 p-6 text-center text-sm">
            {t(goals.length === 0 ? 'goals.empty' : 'goals.noMatch')}
          </p>
        )
      ) : (
        <ul className="grid items-start gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((goal) => (
            <GoalCard
              key={goal.id}
              goal={goal}
              today={today}
              busy={setCompleted.isPending}
              onSetCompleted={(completed) => setCompleted.mutate({ id: goal.id, completed })}
              onEdit={() => setForm({ goal })}
              onDelete={() => setDeleting(goal)}
            />
          ))}
        </ul>
      )}

      {form && <GoalForm goal={form.goal} usedTags={usedTags} onClose={() => setForm(null)} />}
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
