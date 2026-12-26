import { useMutation, useQueryClient } from '@tanstack/react-query'
import { FileUp } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Card } from '@/components/ui/Card'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { ApiError } from '@/lib/apiClient'
import { importApi } from './importApi'

async function importFile(file: File) {
  let data: unknown
  try {
    data = JSON.parse(await file.text())
  } catch {
    throw new ApiError(400, 'import.notJson')
  }
  return importApi.run(data)
}

/** Loads goals and vision sections from a JSON file. What is already there is left alone. */
export function ImportSettings() {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const run = useMutation({
    mutationFn: importFile,
    onSuccess: () => queryClient.invalidateQueries(),
  })

  return (
    <Card title={t('import.title')} className="max-w-lg">
      <div className="space-y-3 text-sm">
        <p>{t('import.hint')}</p>
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-sand-200 bg-sand-100 px-4 py-2 font-medium hover:bg-sand-200 has-focus-visible:outline-2 has-focus-visible:outline-brown-600">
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
            {t('import.done', { ...run.data })}
          </p>
        )}
        <ErrorNote error={run.error} />
      </div>
    </Card>
  )
}
