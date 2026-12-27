import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { meApi } from '@/features/auth/api'
import { renderWithProviders, sampleMe } from '@/test/renderApp'
import { categoriesApi, tasksApi } from './api'
import { todayIn, weekStartOf } from './dates'
import WeekPage from './WeekPage'
import type { Category, Task } from './types'

const today = todayIn(sampleMe.timeZone)

const task = (overrides: Partial<Task>): Task => ({
  id: crypto.randomUUID(),
  title: 'Task',
  notes: null,
  horizon: 'DAY',
  plannedDate: today,
  startTime: null,
  status: 'TODO',
  priority: null,
  estimatedMinutes: null,
  categoryId: null,
  completedAt: null,
  sortOrder: 1,
  ...overrides,
})

const travel: Category = {
  id: 'cat-travel',
  kind: 'TASK',
  systemKey: 'TRAVEL',
  name: null,
  color: '#5B8DB8',
  event: true,
  sortOrder: 0,
  usageCount: 0,
}

function mockApi(data: { range?: Task[]; inbox?: Task[] } = {}) {
  vi.spyOn(meApi, 'get').mockResolvedValue(sampleMe)
  vi.spyOn(categoriesApi, 'list').mockResolvedValue([travel])
  vi.spyOn(tasksApi, 'range').mockResolvedValue(data.range ?? [])
  vi.spyOn(tasksApi, 'inbox').mockResolvedValue(data.inbox ?? [])
}

beforeEach(() => vi.useRealTimers())
afterEach(() => vi.restoreAllMocks())

describe('WeekPage', () => {
  it('shows today’s tasks with the time and category', async () => {
    mockApi({ range: [task({ title: 'Call mom', startTime: '14:30:00', categoryId: travel.id })] })
    renderWithProviders(<WeekPage />, { route: '/week' })

    expect(await screen.findByRole('button', { name: /Call mom$/ })).toHaveTextContent('14:30')
    expect(screen.getByTitle('Travel')).toBeInTheDocument()
  })

  it('marks a task done from the checkbox', async () => {
    const walk = task({ title: 'Walk' })
    mockApi({ range: [walk] })
    const update = vi.spyOn(tasksApi, 'update').mockResolvedValue({ ...walk, status: 'DONE' })
    renderWithProviders(<WeekPage />, { route: '/week' })

    await userEvent.click(await screen.findByRole('checkbox', { name: 'Mark “Walk” as done' }))

    expect(update).toHaveBeenCalledWith(walk.id, { status: 'DONE' })
  })

  it('creates a task for the week from the drawer', async () => {
    mockApi()
    const create = vi.spyOn(tasksApi, 'create').mockResolvedValue(task({}))
    renderWithProviders(<WeekPage />, { route: '/week' })

    await userEvent.click(await screen.findByRole('button', { name: 'New task' }))
    await userEvent.type(screen.getByLabelText('Title'), 'Buy flowers')
    await userEvent.click(screen.getByRole('button', { name: 'Save task' }))

    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Buy flowers',
        horizon: 'WEEK',
        plannedDate: weekStartOf(today, sampleMe.weekStart),
        status: 'TODO',
      }),
    )
  })

  it('requires a title', async () => {
    mockApi()
    const create = vi.spyOn(tasksApi, 'create')
    renderWithProviders(<WeekPage />, { route: '/week' })

    await userEvent.click(await screen.findByRole('button', { name: 'New task' }))
    await userEvent.click(screen.getByRole('button', { name: 'Save task' }))

    expect(await screen.findByText('This field is required')).toBeInTheDocument()
    expect(create).not.toHaveBeenCalled()
  })

  it('deletes a task only after confirming', async () => {
    const walk = task({ title: 'Walk' })
    mockApi({ range: [walk] })
    const remove = vi.spyOn(tasksApi, 'remove').mockResolvedValue()
    renderWithProviders(<WeekPage />, { route: '/week' })

    await userEvent.click(await screen.findByRole('button', { name: /Walk$/ }))
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }))
    expect(remove).not.toHaveBeenCalled()

    const confirm = screen.getByRole('alertdialog')
    await userEvent.click(within(confirm).getByRole('button', { name: 'Delete' }))
    expect(remove).toHaveBeenCalledWith(walk.id)
  })

  it('shows the translated server error when saving fails', async () => {
    mockApi()
    const { ApiError } = await import('@/lib/apiClient')
    vi.spyOn(tasksApi, 'create').mockRejectedValue(new ApiError(400, 'task.category.invalid'))
    renderWithProviders(<WeekPage />, { route: '/week' })

    await userEvent.click(await screen.findByRole('button', { name: 'New task' }))
    await userEvent.type(screen.getByLabelText('Title'), 'X')
    await userEvent.click(screen.getByRole('button', { name: 'Save task' }))

    expect((await screen.findAllByRole('alert'))[0]).toHaveTextContent(
      'This category is not available',
    )
  })

  it('filters by status', async () => {
    mockApi({ range: [task({ title: 'Open one' }), task({ title: 'Finished', status: 'DONE' })] })
    renderWithProviders(<WeekPage />, { route: '/week' })
    await screen.findByRole('button', { name: /Open one$/ })

    await userEvent.selectOptions(screen.getByLabelText('Status'), 'DONE')

    expect(screen.queryByRole('button', { name: /Open one$/ })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Finished$/ })).toBeInTheDocument()
  })

  it('shows seven day columns and the week strip in the week view', async () => {
    mockApi({ range: [task({ title: 'Weekly goal', horizon: 'WEEK', plannedDate: '2026-12-07' })] })
    renderWithProviders(<WeekPage />, { route: '/week?date=2026-12-09' })

    expect(await screen.findByRole('button', { name: 'Weekly goal' })).toBeInTheDocument()
    expect(screen.getByText('0 of 1 tasks done')).toBeInTheDocument()
    expect(screen.queryByRole('tab')).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Mon 7' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Sun 13' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'What matters this week' })).toBeInTheDocument()
  })

  it('adds a goal of the week from its own line', async () => {
    mockApi()
    const create = vi.spyOn(tasksApi, 'create').mockResolvedValue(task({}))
    renderWithProviders(<WeekPage />, { route: '/week?date=2026-12-09' })

    const line = await screen.findByLabelText('Add something that matters this week…')
    await userEvent.type(line, ' Rest {Enter}')

    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Rest', horizon: 'WEEK', plannedDate: '2026-12-07' }),
    )
    await waitFor(() => expect(line).toHaveValue(''))
  })

  it('opens a new task for the clicked day in the week view', async () => {
    mockApi()
    const create = vi.spyOn(tasksApi, 'create').mockResolvedValue(task({}))
    renderWithProviders(<WeekPage />, { route: '/week?date=2026-12-09' })

    await userEvent.click(await screen.findByRole('button', { name: 'Add a task on 11 December' }))
    await userEvent.type(screen.getByLabelText('Title'), 'Dinner')
    await userEvent.click(screen.getByRole('button', { name: 'Save task' }))

    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({ horizon: 'DAY', plannedDate: '2026-12-11', title: 'Dinner' }),
    )
  })

  it('keeps tasks without a date and of the month below the week', async () => {
    mockApi({
      range: [
        task({ title: 'Renew passport', horizon: 'MONTH', plannedDate: '2026-12-01' }),
        task({ title: 'Earlier day', plannedDate: '2026-12-02' }),
      ],
      inbox: [task({ title: 'Someday', horizon: 'NONE', plannedDate: null })],
    })
    renderWithProviders(<WeekPage />, { route: '/week?date=2026-12-09' })

    const undated = await screen.findByRole('region', { name: 'Without a date' })
    expect(await within(undated).findByText('Someday')).toBeInTheDocument()
    const month = screen.getByRole('region', { name: 'This month' })
    expect(within(month).getByText('Renew passport')).toBeInTheDocument()
    expect(screen.queryByText('Earlier day')).not.toBeInTheDocument()
    expect(tasksApi.range).toHaveBeenCalledWith('2026-12-01', '2026-12-13')

    await userEvent.click(screen.getByRole('button', { name: 'Add a task without a date' }))
    expect(screen.getByLabelText('Plan for')).toHaveValue('NONE')
  })

  it('offers the way back only from another week', async () => {
    mockApi({})
    renderWithProviders(<WeekPage />, { route: '/week' })

    await userEvent.click(await screen.findByRole('button', { name: 'Next period' }))
    await userEvent.click(screen.getByRole('button', { name: 'This week' }))
    expect(screen.queryByRole('button', { name: 'This week' })).not.toBeInTheDocument()
  })
})
