import { useTranslation } from 'react-i18next'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useMe } from '@/features/auth/useMe'
import { ErrorPage } from './ErrorPage'

/** Protects routes: unauthenticated users go to /login and come back to the page they asked for (AC-AUTH-2). */
export default function RequireAuth() {
  const { t } = useTranslation()
  const { data: me, isPending, errorUpdateCount, refetch } = useMe()
  const location = useLocation()

  // Only when nothing was ever loaded: a missed answer later does not take away the open page.
  if (me === undefined && errorUpdateCount > 0)
    return <ErrorPage onRetry={() => void refetch()} retriesItself />
  if (isPending) return <p className="p-6">{t('common.loading')}</p>
  if (!me)
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  return <Outlet />
}
