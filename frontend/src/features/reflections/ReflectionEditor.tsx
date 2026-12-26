import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { Field, Textarea } from '@/components/ui/Field'
import { TEXT_FIELDS } from './api'
import type { ReflectionText } from './api'
import { useSaveReflection } from './hooks'
import { useAutosave, useLeaveWarning } from './useAutosave'

/** Saves by itself while writing. */
export function ReflectionEditor({ month, initial }: { month: string; initial: ReflectionText }) {
  const { t } = useTranslation()
  const save = useSaveReflection(month)
  const { value, change, flush, waiting } = useAutosave(initial, save.mutate)
  const unsaved = waiting || save.isPending
  useLeaveWarning(unsaved || save.isError)

  return (
    <div className="space-y-4">
      {TEXT_FIELDS.map((field) => (
        <Field key={field} label={t(`reflections.${field}`)}>
          {(p) => (
            <Textarea
              {...p}
              rows={5}
              maxLength={20000}
              placeholder={t(`reflections.hints.${field}`)}
              className="field-sizing-content min-h-28 leading-relaxed"
              value={value[field]}
              onChange={(e) => change({ ...value, [field]: e.target.value })}
              onBlur={flush}
            />
          )}
        </Field>
      ))}
      <ErrorNote error={save.error} />
      <div className="flex min-h-9 items-center gap-3 text-sm text-brown-600">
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
