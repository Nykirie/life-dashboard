import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { meApi } from '@/features/auth/api'
import DashboardPage from '@/features/dashboard/DashboardPage'
import { dashboardApi } from '@/features/dashboard/api'
import { todayIn } from '@/features/tasks/dates'
import { dashboard } from '@/test/habitData'
import { renderWithProviders, sampleMe } from '@/test/renderApp'
import { fitnessApi } from '@/features/fitness/api'
import BodyPage from './BodyPage'
import { bodyApi } from './api'
import type { BodyDay } from './api'

const today = todayIn(sampleMe.timeZone)
let stored: BodyDay | null

beforeEach(() => {
  stored = null
  localStorage.clear()
  vi.spyOn(fitnessApi, 'plans').mockResolvedValue([])
  vi.spyOn(fitnessApi, 'workouts').mockResolvedValue([])
  vi.spyOn(fitnessApi, 'progress').mockResolvedValue([])
  vi.spyOn(meApi, 'get').mockResolvedValue({ ...sampleMe, enabledModules: ['fitness'] })
  vi.spyOn(dashboardApi, 'get').mockImplementation(async () =>
    dashboard({ date: today, body: stored }),
  )
  vi.spyOn(bodyApi, 'save').mockImplementation(
    async (date, values) => (stored = { date, ...values }),
  )
})
afterEach(() => vi.restoreAllMocks())

describe('the body in My day', () => {
  it('adds up quick taps and keeps the other values', async () => {
    renderWithProviders(<DashboardPage />)
    await userEvent.click(await screen.findByRole('button', { name: 'Other amount' }))
    const add = screen.getByRole('button', { name: 'Add 250 ml of water' })

    await userEvent.click(add)
    await userEvent.click(add)
    await userEvent.selectOptions(screen.getByLabelText('How long did you sleep?'), '7.5')

    await waitFor(() =>
      expect(stored).toEqual({ date: today, waterMl: 500, sleepHours: 7.5, stretchMinutes: 0 }),
    )
    expect(screen.getByText('0.5 of 2 l')).toBeInTheDocument()
    expect(screen.getByText('7.5 of 8 h')).toBeInTheDocument()
    expect(document.querySelector('[data-share="0.25"]')).toBeInTheDocument()
  })

  it('adds a whole bottle of the chosen size and remembers the size', async () => {
    const { unmount } = renderWithProviders(<DashboardPage />)
    await userEvent.click(await screen.findByRole('button', { name: 'Add 1 bottle of water' }))
    await waitFor(() => expect(stored?.waterMl).toBe(1180))

    await userEvent.click(screen.getByRole('button', { name: 'Other amount' }))
    await userEvent.selectOptions(screen.getByLabelText('Bottle size'), '1.4 l')
    await userEvent.click(screen.getByRole('button', { name: 'Add 1 bottle of water' }))
    await waitFor(() => expect(stored?.waterMl).toBe(2580))
    const less = screen.getByRole('button', { name: 'Remove 1 bottle of water' })
    expect(less).toHaveTextContent('−1 bottle')
    await userEvent.click(less)
    await waitFor(() => expect(stored?.waterMl).toBe(1180))

    unmount()
    renderWithProviders(<DashboardPage />)
    await userEvent.click(await screen.findByRole('button', { name: 'Other amount' }))
    expect(screen.getByLabelText('Bottle size')).toHaveValue('1400')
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

describe('BodyPage', () => {
  it('shows the workouts of the day together with water and sleep', async () => {
    vi.spyOn(bodyApi, 'range').mockResolvedValue([])
    renderWithProviders(<BodyPage />)

    const card = await screen.findByRole('region', { name: 'Water, sleep and trainings' })
    expect(await within(card).findByText('No workout on this day.')).toBeInTheDocument()
    expect(within(card).getByRole('link', { name: 'Open workouts' })).toBeInTheDocument()
  })
})
