import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import LoginPage from '@/features/auth/LoginPage'
import RegisterPage from '@/features/auth/RegisterPage'
import { ME_KEY, useMe } from '@/features/auth/useMe'
import DashboardPage from '@/features/dashboard/DashboardPage'
import SettingsPage from '@/features/settings/SettingsPage'
import TasksPage from '@/features/tasks/TasksPage'
import { setUnauthorizedHandler } from '@/lib/apiClient'
import AppLayout from './AppLayout'
import ComingSoonPage from './ComingSoonPage'
import ModuleRoute from './ModuleRoute'
import NotFoundPage from './NotFoundPage'
import RequireAuth from './RequireAuth'
import { navGroups, routePath } from './navigation'

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false, staleTime: 30_000 } },
})

// A request that comes back "no session" drops the cached user; RequireAuth then redirects to /login.
setUnauthorizedHandler(() => queryClient.setQueryData(ME_KEY, null))

const moduleRoutes = navGroups.flatMap((g) => g.items)

/** Keeps the UI language in sync with the user's saved locale (BR-I18N-4). */
function LocaleSync() {
  const { i18n } = useTranslation()
  const { data: me } = useMe()
  useEffect(() => {
    if (me && i18n.language !== me.locale) void i18n.changeLanguage(me.locale)
  }, [me, i18n])
  return null
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <LocaleSync />
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route element={<RequireAuth />}>
            <Route element={<AppLayout />}>
              <Route index element={<DashboardPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route
                path="/tasks"
                element={
                  <ModuleRoute module="tasks">
                    <TasksPage />
                  </ModuleRoute>
                }
              />
              {moduleRoutes
                .filter((item) => routePath(item) !== '/tasks')
                .map((item) => (
                  <Route
                    key={item.id}
                    path={routePath(item)}
                    element={
                      <ModuleRoute module={item.module}>
                        <ComingSoonPage />
                      </ModuleRoute>
                    }
                  />
                ))}
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  )
}
