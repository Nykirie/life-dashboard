import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import LoginPage from '@/features/auth/LoginPage'
import { ME_KEY, useMe } from '@/features/auth/useMe'
import BodyPage from '@/features/body/BodyPage'
import ChallengesPage from '@/features/challenges/ChallengesPage'
import DashboardPage from '@/features/dashboard/DashboardPage'
import FinancePage from '@/features/finance/FinancePage'
import FitnessPage from '@/features/fitness/FitnessPage'
import GoalsPage from '@/features/goals/GoalsPage'
import HabitDetailPage from '@/features/habits/HabitDetailPage'
import HabitsManagePage from '@/features/habits/HabitsManagePage'
import HabitsPage from '@/features/habits/HabitsPage'
import MealsPage from '@/features/meals/MealsPage'
import MoodPage from '@/features/mood/MoodPage'
import ReflectionPage from '@/features/reflections/ReflectionPage'
import ReflectionsPage from '@/features/reflections/ReflectionsPage'
import ReviewPage from '@/features/review/ReviewPage'
import { ImportSettings } from '@/features/settings/ImportSettings'
import { ExerciseSettings } from '@/features/fitness/ExerciseSettings'
import { SavedPrograms } from '@/features/fitness/SavedPrograms'
import { AccountPage, CategoriesPage, PreferencesPage } from '@/features/settings/SettingsPage'
import WeekPage from '@/features/tasks/WeekPage'
import ThoughtsPage from '@/features/thoughts/ThoughtsPage'
import VisionBoardPage from '@/features/vision/VisionBoardPage'
import { ApiError, setUnauthorizedHandler } from '@/lib/apiClient'
import AppLayout from './AppLayout'
import ComingSoonPage from './ComingSoonPage'
import ModuleRoute from './ModuleRoute'
import MovedPage from './MovedPage'
import NotFoundPage from './NotFoundPage'
import RequireAuth from './RequireAuth'
import { navGroups, routePath } from './navigation'

/** While developing, a failed request is also written to the console, which Vite sends to its own output. */
const logError = (error: unknown) => {
  if (!import.meta.env.DEV) return
  if (error instanceof ApiError && error.code === 'UNAUTHENTICATED') return
  console.error('Request failed', error)
}

const queryClient = new QueryClient({
  queryCache: new QueryCache({ onError: logError }),
  mutationCache: new MutationCache({ onError: logError }),
  defaultOptions: { queries: { retry: false, staleTime: 30_000 } },
})

// A request that comes back "no session" drops the cached user; RequireAuth then redirects to /login.
setUnauthorizedHandler(() => queryClient.setQueryData(ME_KEY, null))

/** Finished pages; each is reachable only while its module is enabled. */
const pages = [
  { path: '/week', module: 'tasks', element: <WeekPage /> },
  { path: '/habits', module: 'habits', element: <HabitsPage /> },
  { path: '/habits/manage', module: 'habits', element: <HabitsManagePage /> },
  { path: '/habits/:id', module: 'habits', element: <HabitDetailPage /> },
  { path: '/thoughts', module: 'thoughts', element: <ThoughtsPage /> },
  { path: '/goals', module: 'goals', element: <GoalsPage /> },
  { path: '/vision-board', module: 'vision', element: <VisionBoardPage /> },
  { path: '/mood', module: 'mood', element: <MoodPage /> },
  { path: '/review', module: 'review', element: <ReviewPage /> },
  { path: '/body', module: 'fitness', element: <BodyPage /> },
  { path: '/fitness', module: 'fitness', element: <FitnessPage /> },
  { path: '/meals', module: 'meals', element: <MealsPage /> },
  { path: '/meals/recipes', module: 'meals', element: <MealsPage tab="recipes" /> },
  { path: '/meals/shopping', module: 'meals', element: <MealsPage tab="shopping" /> },
  { path: '/challenges', module: 'challenges', element: <ChallengesPage /> },
  { path: '/finance', module: 'finance', element: <FinancePage /> },
  { path: '/finance/bills', module: 'finance', element: <FinancePage tab="bills" /> },
  { path: '/finance/savings', module: 'finance', element: <FinancePage tab="savings" /> },
  { path: '/finance/year', module: 'finance', element: <FinancePage tab="year" /> },
  { path: '/reflections', module: 'reflections', element: <ReflectionsPage /> },
  { path: '/reflections/:month', module: 'reflections', element: <ReflectionPage /> },
]
const comingSoonRoutes = navGroups
  .flatMap((g) => g.items)
  .filter((item) => !pages.some((page) => page.path === routePath(item)))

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
          <Route element={<RequireAuth />}>
            <Route element={<AppLayout />}>
              <Route index element={<DashboardPage />} />
              <Route path="/settings" element={<AccountPage />} />
              <Route path="/settings/preferences" element={<PreferencesPage />} />
              <Route path="/settings/categories" element={<CategoriesPage />} />
              <Route path="/settings/exercises" element={<ExerciseSettings />} />
              <Route path="/settings/programs" element={<SavedPrograms />} />
              <Route path="/settings/import" element={<ImportSettings />} />
              {pages.map(({ path, module, element }) => (
                <Route
                  key={path}
                  path={path}
                  element={<ModuleRoute module={module}>{element}</ModuleRoute>}
                />
              ))}
              {comingSoonRoutes.map((item) => (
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
              {/* Pages that became part of another one. */}
              <Route path="/tasks" element={<MovedPage to="/week" keeps="date" />} />
              <Route path="/fitness/stretching" element={<MovedPage to="/fitness" />} />
              <Route path="/vision" element={<MovedPage to="/goals" />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  )
}
