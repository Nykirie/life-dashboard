import { useTranslation } from 'react-i18next'
import { errorMessage } from '@/lib/errors'

/** Shows a translated API error, or nothing when there is none. */
export function ErrorNote({ error }: { error: unknown }) {
  const { t } = useTranslation()
  if (!error) return null
  return (
    <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-800">
      {errorMessage(t, error)}
    </p>
  )
}
