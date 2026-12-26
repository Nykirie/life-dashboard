import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { meApi } from '@/features/auth/api'
import { habitsApi } from '@/features/habits/api'
import { categoriesApi, tasksApi } from '@/features/tasks/api'
import { todayIn } from '@/features/tasks/dates'
import { thoughtsApi } from '@/features/thoughts/api'
import { ApiError } from '@/lib/apiClient'
import { dashboard, habitToday, habitYear, task } from '@/test/habitData'
import { renderWithProviders, sampleMe } from '@/test/renderApp'
import DashboardPage from './DashboardPage'
import { dashboardApi } from './api'
import type { Dashboard } from './types'

const today = todayIn(sampleMe.timeZone)

function mockApi(data: Partial<Dashboard> = {}, me = sampleMe) {
  vi.spyOn(meApi, 'get').mockResolvedValue(me)
  vi.spyOn(categoriesApi, 'list').mockResolvedValue([])
  vi.spyOn(habitsApi, 'year').mockResolvedValue(habitYear)
  return vi
    .spyOn(dashboardApi, 'get')
    .mockResolvedValue(dashboard({ date: today, habitProgress: { done: 0, total: 1 }, ...data }))
}

afterEach(() => vi.restoreAllMocks())

describe('DashboardPage', () => {
  it('checks a habit at once, before the server answers', async () => {
    mockApi({ habits: [habitToday({}, { currentStreak: 3 })] })
    const setDone = vi.spyOn(habitsApi, 'setDone').mockReturnValue(new Promise(() => {}))
    renderWithProviders(<DashboardPage />)

    await userEvent.click(await screen.findByRole('checkbox', { name: 'Read' }))

    expect(await screen.findByRole('checkbox', { name: 'Read' })).toBeChecked()
    expect(screen.getByTitle('Current streak')).toHaveTextContent('4')
    expect(screen.getByRole('img', { name: 'Today: 1 of 1 done' })).toHaveTextContent('100%')
    expect(setDone).toHaveBeenCalledWith('h-read', today, true)
  })

  it('unchecks the habit again and says why when saving fails', async () => {
    mockApi({ habits: [habitToday()] })
    vi.spyOn(habitsApi, 'setDone').mockRejectedValue(new ApiError(409, 'habit.archived'))
    renderWithProviders(<DashboardPage />)

    await userEvent.click(await screen.findByRole('checkbox', { name: 'Read' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('This habit is archived')
    expect(screen.getByRole('checkbox', { name: 'Read' })).not.toBeChecked()
  })

  it('offers the starter habits when there are none', async () => {
    mockApi()
    const starters = vi.spyOn(habitsApi, 'createStarters').mockResolvedValue([])
    renderWithProviders(<DashboardPage />)

    await userEvent.click(await screen.findByRole('button', { name: 'Add 5 starter habits' }))

    expect(starters).toHaveBeenCalled()
  })

  it('adds a task for today with Enter and clears the field', async () => {
    const get = mockApi()
    const create = vi.spyOn(tasksApi, 'create').mockResolvedValue(task())
    renderWithProviders(<DashboardPage />)
    const input = await screen.findByRole('textbox', { name: 'Add a task for today…' })

    await userEvent.type(input, '  Call mom {Enter}')

    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Call mom', horizon: 'DAY', plannedDate: today }),
    )
    await waitFor(() => expect(input).toHaveValue(''))
    await waitFor(() => expect(get).toHaveBeenCalledTimes(2))
  })

  it('moves an overdue task to today', async () => {
    const late = task({ id: 'late', title: 'Pay bill', plannedDate: '2020-01-01' })
    mockApi({ overdue: [late] })
    const move = vi.spyOn(tasksApi, 'moveToToday').mockResolvedValue(late)
    renderWithProviders(<DashboardPage />)

    const overdue = await screen.findByRole('region', { name: 'Overdue' })
    await userEvent.click(within(overdue).getByRole('button', { name: 'Move to today' }))

    expect(move).toHaveBeenCalledWith('late')
  })

  it('counts tasks and habits together in the day score', async () => {
    mockApi({
      habits: [habitToday()],
      today: [task({ status: 'DONE' }), task({ id: 't-2' }), task({ id: 't-3' })],
    })
    renderWithProviders(<DashboardPage />)

    expect(await screen.findByRole('img', { name: 'Today: 1 of 4 done' })).toHaveTextContent('25%')
  })

  it('saves the thought of the day', async () => {
    mockApi()
    const save = vi.spyOn(thoughtsApi, 'save').mockResolvedValue({ date: today, text: 'Sun' })
    renderWithProviders(<DashboardPage />)

    await userEvent.type(await screen.findByRole('textbox', { name: 'Thought' }), 'Sun')
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))

    expect(save).toHaveBeenCalledWith(today, 'Sun')
  })

  it('shows only the enabled modules', async () => {
    mockApi({ habits: [habitToday()] }, { ...sampleMe, enabledModules: ['tasks'] })
    renderWithProviders(<DashboardPage />)

    expect(await screen.findByRole('region', { name: 'Today' })).toBeInTheDocument()
    expect(screen.queryByRole('checkbox', { name: 'Read' })).not.toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Positive thought' })).not.toBeInTheDocument()
  })
})
