import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { meApi } from '@/features/auth/api'
import DashboardPage from '@/features/dashboard/DashboardPage'
import { dashboardApi } from '@/features/dashboard/api'
import { shiftDate, todayIn } from '@/features/tasks/dates'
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
    await userEvent.selectOptions(await screen.findByLabelText('Bottle size'), '890 ml')
    const add = screen.getByRole('button', { name: 'Add 1 bottle of water' })

    await userEvent.click(add)
    await userEvent.click(add)
    await userEvent.selectOptions(screen.getByLabelText('How long did you sleep?'), '7.5')

    await waitFor(() =>
      expect(stored).toEqual({ date: today, waterMl: 1780, sleepHours: 7.5, stretchMinutes: 0 }),
    )
    expect(screen.getByText('1.78 of 2 l')).toBeInTheDocument()
    expect(screen.getByText('7.5 of 8 h')).toBeInTheDocument()
    expect(document.querySelector('[data-share="0.89"]')).toBeInTheDocument()
  })

  it('adds a whole bottle of the chosen size and remembers the size', async () => {
    const { unmount } = renderWithProviders(<DashboardPage />)
    await userEvent.click(await screen.findByRole('button', { name: 'Add 1 bottle of water' }))
    await waitFor(() => expect(stored?.waterMl).toBe(1180))

    await userEvent.selectOptions(screen.getByLabelText('Bottle size'), '1400 ml')
    await userEvent.click(screen.getByRole('button', { name: 'Add 1 bottle of water' }))
    await waitFor(() => expect(stored?.waterMl).toBe(2580))
    const less = screen.getByRole('button', { name: 'Remove 1 bottle of water' })
    expect(less).toHaveTextContent('−1')
    await userEvent.click(less)
    await waitFor(() => expect(stored?.waterMl).toBe(1180))

    unmount()
    renderWithProviders(<DashboardPage />)
    expect(await screen.findByLabelText('Bottle size')).toHaveValue('1400')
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
  it('fills a drop and a moon for each of the last seven days', async () => {
    vi.spyOn(bodyApi, 'range').mockResolvedValue([
      { date: today, waterMl: 1000, sleepHours: 8, stretchMinutes: 5 },
    ])
    renderWithProviders(<BodyPage />)

    const card = await screen.findByRole('region', { name: 'Last 7 days' })
    expect(within(card).getAllByRole('columnheader')).toHaveLength(7)
    const water = within(card).getByRole('row', { name: /^Water/ })
    await waitFor(() =>
      expect(within(water).getAllByRole('cell')[6].querySelector('svg')).toHaveAttribute(
        'data-share',
        '0.5',
      ),
    )
  })

  it('keeps the numbers on the screen while the day before is loading', async () => {
    const yesterday = shiftDate('day', today, -1)
    vi.spyOn(bodyApi, 'range')
      .mockResolvedValueOnce([
        { date: yesterday, waterMl: 1500, sleepHours: 7, stretchMinutes: 0 },
        { date: today, waterMl: 500, sleepHours: 8, stretchMinutes: 0 },
      ])
      .mockReturnValue(new Promise(() => {}))
    renderWithProviders(<BodyPage />)
    await screen.findByText('0.5 of 2 l')

    await userEvent.click(screen.getByRole('button', { name: 'Previous day' }))

    expect(screen.getByText('1.5 of 2 l')).toBeInTheDocument()
    expect(screen.queryByText('Loading…')).not.toBeInTheDocument()
  })

  it('only shows the day when past days are locked', async () => {
    vi.spyOn(meApi, 'get').mockResolvedValue({
      ...sampleMe,
      editPastDays: false,
      enabledModules: ['fitness'],
    })
    vi.spyOn(bodyApi, 'range').mockResolvedValue([
      { date: today, waterMl: 1180, sleepHours: 7, stretchMinutes: 5 },
    ])
    renderWithProviders(<BodyPage />)

    expect(await screen.findByText('1.18 of 2 l')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /bottle|stretching/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Fill in on the Dashboard' })).toHaveAttribute(
      'href',
      '/',
    )
  })
})
