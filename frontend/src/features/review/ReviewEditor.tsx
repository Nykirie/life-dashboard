import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { Field, Textarea } from '@/components/ui/Field'
import { useAutosave, useLeaveWarning } from '@/features/reflections/useAutosave'
import { useTaskMutations, useTasksRange } from '@/features/tasks/hooks'
import { REVIEW_FIELDS } from './api'
import type { ReviewText } from './api'
import { useSaveReview } from './hooks'
import { focusLines } from './weeks'

interface Props {
  week: string
  /** First day of the week that gets the focus as tasks; null without the planner. */
  ahead: string | null
  initial: ReviewText
}

/** Saves by itself while writing. */
export function ReviewEditor({ week, ahead, initial }: Props) {
  const { t } = useTranslation()
  const save = useSaveReview(week)
  const { value, change, flush, waiting } = useAutosave(initial, save.mutate)
  const unsaved = waiting || save.isPending
  useLeaveWarning(unsaved || save.isError)

  return (
    <div className="flex flex-1 flex-col gap-4">
      {REVIEW_FIELDS.map((field) => (
        <Field key={field} label={t(`review.${field}`)} className="flex flex-1 flex-col">
          {(p) => (
            <Textarea
              {...p}
              rows={3}
              maxLength={20000}
              placeholder={t(`review.hints.${field}`)}
              className="field-sizing-content min-h-20 flex-1 leading-relaxed"
              value={value[field]}
              onChange={(e) => change({ ...value, [field]: e.target.value })}
              onBlur={flush}
            />
          )}
        </Field>
      ))}
      {ahead && <FocusTasks lines={focusLines(value.focus)} week={ahead} />}
      <ErrorNote error={save.error} />
      <div className="flex min-h-9 items-center gap-3 text-sm text-muted">
        <span role="status">
          {unsaved
            ? t('reflections.saving')
            : save.isError
              ? t('reflections.notSaved')
              : save.isSuccess
                ? t('reflections.saved')
                : t('reflections.autosave')}
        </span>
        {save.isError && !unsaved && (
          <Button type="button" variant="secondary" onClick={() => save.mutate(value)}>
            {t('reflections.retry')}
          </Button>
        )}
      </div>
    </div>
  )
}

/** Turns each line of the focus into a task for the week, once. */
function FocusTasks({ lines, week }: { lines: string[]; week: string }) {
  const { t } = useTranslation()
  const { data } = useTasksRange(week, week)
  const { create } = useTaskMutations()
  const planned = data?.filter((x) => x.horizon === 'WEEK').map((x) => x.title)
  const missing = planned ? lines.filter((line) => !planned.includes(line.slice(0, 200))) : []

  const add = async () => {
    for (const line of missing) {
      await create.mutateAsync({
        title: line.slice(0, 200),
        notes: null,
        horizon: 'WEEK',
        plannedDate: week,
        startTime: null,
        status: 'TODO',
        priority: null,
        estimatedMinutes: null,
        categoryId: null,
      })
    }
  }

  if (lines.length === 0 || !planned) return null
  return (
    <div className="space-y-2">
      {missing.length > 0 ? (
        <Button
          type="button"
          variant="secondary"
          disabled={create.isPending}
          // The error is shown below.
          onClick={() => void add().catch(() => undefined)}
        >
          {t('review.makeTasks', { count: missing.length })}
        </Button>
      ) : (
        <p className="text-sm text-muted">{t('review.tasksMade')}</p>
      )}
      <ErrorNote error={create.error} />
    </div>
  )
}
