import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import type { ReactElement } from 'react'
import { MemoryRouter } from 'react-router-dom'
import '@/i18n'
import type { Me } from '@/features/auth/api'

export const sampleMe: Me = {
  id: '1',
  email: 'me@example.com',
  displayName: 'Stela',
  locale: 'en',
  timeZone: 'Europe/Sofia',
  weekStart: 'MONDAY',
  currency: 'EUR',
  showChallenges: false,
  showVisionBoard: false,
  editPastDays: true,
  heightCm: null,
  enabledModules: ['tasks', 'habits', 'thoughts'],
}

export function renderWithProviders(ui: ReactElement, { route = '/' } = {}) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
    </QueryClientProvider>,
  )
}
