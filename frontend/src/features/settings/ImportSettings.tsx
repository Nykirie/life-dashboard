import { useMutation, useQueryClient } from '@tanstack/react-query'
import { FileUp } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Card } from '@/components/ui/Card'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { ApiError } from '@/lib/apiClient'
import { importApi } from './importApi'

const COUNTED = [
  'goals',
  'workoutPlans',
  'trainingSlots',
  'trainingNames',
  'exercises',
  'stretches',
  'recipes',
] as const

async function importFile(file: File) {
  let data: unknown
  try {
    data = JSON.parse(await file.text())
  } catch {
    throw new ApiError(400, 'import.notJson')
  }
  return importApi.run(data)
}

/** Loads goals, workouts, stretches and recipes from a JSON file. What is already there is left alone. */
export function ImportSettings() {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const run = useMutation({
    mutationFn: importFile,
    onSuccess: () => queryClient.invalidateQueries(),
  })

  const added = [
    ...COUNTED.filter((key) => run.data?.[key]).map((key) =>
      t(`import.counts.${key}`, { count: run.data?.[key] }),
    ),
    ...(run.data?.nutritionTargets ? [t('import.counts.nutritionTargets')] : []),
  ]

  return (
    <Card title={t('import.title')} icon={FileUp}>
      <div className="space-y-3 text-sm">
        <p>{t('import.hint')}</p>
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-line bg-soft px-4 py-2 font-medium hover:bg-line has-focus-visible:outline-2 has-focus-visible:outline-accent">
          <FileUp size={16} aria-hidden />
          {t(run.isPending ? 'common.loading' : 'import.choose')}
          <input
            type="file"
            accept="application/json,.json"
            className="sr-only"
            disabled={run.isPending}
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) run.mutate(file)
              e.target.value = ''
            }}
          />
        </label>
        {run.data && (
          <p role="status" className="text-green-800">
            {added.length > 0 ? t('import.done', { list: added.join(', ') }) : t('import.nothing')}{' '}
            {run.data.skipped > 0 && t('import.skipped', { count: run.data.skipped })}
          </p>
        )}
        <ErrorNote error={run.error} />
      </div>
    </Card>
  )
}
