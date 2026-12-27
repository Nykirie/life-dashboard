import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { Sprig } from '@/components/ui/Sprig'

interface Props {
  onRetry: () => void
  /** It keeps trying without a click. */
  retriesItself?: boolean
}

/** The whole screen when the app cannot be shown, whatever the reason. */
export function ErrorPage({ onRetry, retriesItself }: Props) {
  const { t } = useTranslation()
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-4 p-6 text-center">
      <Sprig className="h-14 text-sage" />
      <div role="alert" className="space-y-2">
        <h1 className="text-2xl font-medium">{t('errorPage.title')}</h1>
        <p className="text-muted">
          {t('errorPage.text')} {t(retriesItself ? 'errorPage.waits' : 'errorPage.reload')}
        </p>
      </div>
      <Button onClick={onRetry}>{t('errorPage.retry')}</Button>
    </main>
  )
}
