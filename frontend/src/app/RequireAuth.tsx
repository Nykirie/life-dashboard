import { useTranslation } from 'react-i18next'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useMe } from '@/features/auth/useMe'

/** Protects routes: unauthenticated users go to /login and come back to the page they asked for (AC-AUTH-2). */
export default function RequireAuth() {
  const { t } = useTranslation()
  const { data: me, isPending, isError } = useMe()
  const location = useLocation()

  if (isPending) return <p className="p-6">{t('common.loading')}</p>
  if (isError)
    return (
      <p role="alert" className="p-6">
        {t('errors.unexpected')}
      </p>
    )
  if (!me)
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  return <Outlet />
}
