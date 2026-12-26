import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { meApi } from '@/features/auth/api'
import DashboardPage from '@/features/dashboard/DashboardPage'
import { dashboardApi } from '@/features/dashboard/api'
import { todayIn } from '@/features/tasks/dates'
import { dashboard } from '@/test/habitData'
import { renderWithProviders, sampleMe } from '@/test/renderApp'
import { bodyApi } from './api'
import type { BodyDay } from './api'

const today = todayIn(sampleMe.timeZone)
let stored: BodyDay | null

beforeEach(() => {
  stored = null
  vi.spyOn(meApi, 'get').mockResolvedValue({ ...sampleMe, enabledModules: ['fitness'] })
  vi.spyOn(dashboardApi, 'get').mockImplementation(async () =>
    dashboard({ date: today, body: stored }),
  )
  vi.spyOn(bodyApi, 'save').mockImplementation(
    async (date, values) => (stored = { date, ...values }),
  )
})
afterEach(() => vi.restoreAllMocks())

describe('BodyCard', () => {
  it('adds up quick taps and keeps the other values', async () => {
    renderWithProviders(<DashboardPage />)
    const add = await screen.findByRole('button', { name: 'Add 250 ml of water' })

    await userEvent.click(add)
    await userEvent.click(add)
    await userEvent.selectOptions(screen.getByLabelText('How long did you sleep?'), '7.5')

    await waitFor(() =>
      expect(stored).toEqual({ date: today, waterMl: 500, sleepHours: 7.5, stretchMinutes: 0 }),
    )
    expect(screen.getByText('0.5 of 2 l')).toBeInTheDocument()
  })

  it('goes back to what is saved when saving fails', async () => {
    vi.spyOn(bodyApi, 'save').mockRejectedValue(new Error('offline'))
    renderWithProviders(<DashboardPage />)

    await userEvent.click(
      await screen.findByRole('button', { name: 'Add 10 minutes of stretching' }),
    )

    expect(await screen.findByRole('alert')).toBeInTheDocument()
    await waitFor(() => expect(screen.getByText('0 min')).toBeInTheDocument())
  })
})
