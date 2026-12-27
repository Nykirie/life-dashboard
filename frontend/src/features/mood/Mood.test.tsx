import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { meApi } from '@/features/auth/api'
import DashboardPage from '@/features/dashboard/DashboardPage'
import { dashboardApi } from '@/features/dashboard/api'
import { shiftDate, todayIn } from '@/features/tasks/dates'
import { ApiError } from '@/lib/apiClient'
import { dashboard } from '@/test/habitData'
import { renderWithProviders, sampleMe } from '@/test/renderApp'
import MoodPage from './MoodPage'
import { moodApi } from './api'
import type { MoodDay } from './api'

const today = todayIn(sampleMe.timeZone)
const moodRow = () => within(screen.getByRole('group', { name: 'Mood' }))

beforeEach(() => {
  vi.spyOn(meApi, 'get').mockResolvedValue({ ...sampleMe, enabledModules: ['mood'] })
})
afterEach(() => vi.restoreAllMocks())

describe('mood on the home screen', () => {
  it('keeps both ratings when they are tapped quickly one after another', async () => {
    vi.spyOn(dashboardApi, 'get').mockResolvedValue(dashboard({ date: today }))
    let finishFirst = () => {}
    const save = vi
      .spyOn(moodApi, 'save')
      .mockReturnValueOnce(new Promise((resolve) => (finishFirst = () => resolve(undefined))))
      .mockResolvedValue(undefined)
    renderWithProviders(<DashboardPage />)

    await userEvent.click(await screen.findByRole('button', { name: 'Good' }))
    await userEvent.click(screen.getByRole('button', { name: 'Tired' }))
    expect(save).toHaveBeenCalledTimes(1)
    finishFirst()

    await waitFor(() => expect(save).toHaveBeenCalledTimes(2))
    expect(save).toHaveBeenNthCalledWith(1, today, { mood: 4, energy: null })
    expect(save).toHaveBeenNthCalledWith(2, today, { mood: 4, energy: 2 })
  })

  it('clears a rating that is tapped again', async () => {
    vi.spyOn(dashboardApi, 'get').mockResolvedValue(
      dashboard({ date: today, mood: { mood: 4, energy: 2 } }),
    )
    const save = vi.spyOn(moodApi, 'save').mockResolvedValue(undefined)
    renderWithProviders(<DashboardPage />)

    await userEvent.click(await screen.findByRole('button', { name: 'Good', pressed: true }))

    expect(save).toHaveBeenCalledWith(today, { mood: null, energy: 2 })
  })

  it('goes back and says why when saving fails', async () => {
    vi.spyOn(dashboardApi, 'get').mockResolvedValue(dashboard({ date: today }))
    vi.spyOn(moodApi, 'save').mockRejectedValue(new ApiError(400, 'VALIDATION_FAILED'))
    renderWithProviders(<DashboardPage />)

    await userEvent.click(await screen.findByRole('button', { name: 'Great' }))

    expect(await screen.findByRole('alert')).toBeInTheDocument()
    await waitFor(() => expect(moodRow().getByText('Not rated')).toBeInTheDocument())
  })
})

describe('MoodPage', () => {
  it('opens a day of the last week for rating', async () => {
    const yesterday = shiftDate('day', today, -1)
    vi.spyOn(moodApi, 'year').mockResolvedValue([{ date: yesterday, mood: 5, energy: null }])
    renderWithProviders(<MoodPage />)

    await userEvent.click(await screen.findByRole('button', { name: /: Great, Not rated/ }))
    expect(screen.getByTitle('Choose a day')).toHaveTextContent('yesterday')
  })

  it('shows the year with its average and rates a past day', async () => {
    const rated: MoodDay[] = [
      { date: '2025-03-01', mood: 5, energy: null },
      { date: '2025-03-02', mood: 4, energy: null },
    ]
    vi.spyOn(moodApi, 'year').mockImplementation(async (year) => (year === 2025 ? rated : []))
    const save = vi.spyOn(moodApi, 'save').mockResolvedValue(undefined)
    renderWithProviders(<MoodPage />)

    await userEvent.click(await screen.findByTitle('Choose a day'))
    const calendar = within(screen.getByRole('dialog', { name: 'Choose a day' }))
    while (!calendar.queryByText('March 2025'))
      await userEvent.click(calendar.getByRole('button', { name: 'Previous month' }))
    await userEvent.click(calendar.getByRole('button', { name: '2 March 2025' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    expect(
      await screen.findByRole('img', { name: 'Mood: 2 rated days, average 4.5 of 5' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '1 March, Mood: Great' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'March: mood 4.5, energy —' })).toBeInTheDocument()
    expect(moodRow().getByRole('button', { name: 'Good' })).toHaveAttribute('aria-pressed', 'true')

    await userEvent.click(moodRow().getByRole('button', { name: 'Bad' }))
    expect(save).toHaveBeenCalledWith('2025-03-02', { mood: 2, energy: null })

    await userEvent.click(screen.getByRole('button', { name: 'Previous month' }))
    expect(screen.getByTitle('Choose a day')).toHaveTextContent('28 February 2025')

    await userEvent.click(screen.getByRole('button', { name: 'Previous day' }))
    expect(screen.getByTitle('Choose a day')).toHaveTextContent('27 February 2025')
  })
})

describe('mood with locked past days', () => {
  it('can be changed only on the home screen', async () => {
    vi.spyOn(meApi, 'get').mockResolvedValue({
      ...sampleMe,
      editPastDays: false,
      enabledModules: ['mood'],
    })
    vi.spyOn(moodApi, 'year').mockResolvedValue([])
    vi.spyOn(dashboardApi, 'get').mockResolvedValue(dashboard({ date: today }))
    const { unmount } = renderWithProviders(<MoodPage />)
    expect(await screen.findByRole('button', { name: 'Good' })).toBeDisabled()
    unmount()

    renderWithProviders(<DashboardPage />)
    expect(await screen.findByRole('button', { name: 'Good' })).toBeEnabled()
  })
})
