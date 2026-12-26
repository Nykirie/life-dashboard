import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { meApi } from '@/features/auth/api'
import { renderWithProviders, sampleMe } from '@/test/renderApp'
import { categoriesApi, tasksApi } from './api'
import { todayIn } from './dates'
import TasksPage from './TasksPage'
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

function mockApi(data: { range?: Task[]; overdue?: Task[]; inbox?: Task[] } = {}) {
  vi.spyOn(meApi, 'get').mockResolvedValue(sampleMe)
  vi.spyOn(categoriesApi, 'list').mockResolvedValue([travel])
  vi.spyOn(tasksApi, 'range').mockResolvedValue(data.range ?? [])
  vi.spyOn(tasksApi, 'overdue').mockResolvedValue(data.overdue ?? [])
  vi.spyOn(tasksApi, 'inbox').mockResolvedValue(data.inbox ?? [])
}

beforeEach(() => vi.useRealTimers())
afterEach(() => vi.restoreAllMocks())

describe('TasksPage – day view', () => {
  it('shows today’s tasks sorted as returned, with the time and category', async () => {
    mockApi({ range: [task({ title: 'Call mom', startTime: '14:30:00', categoryId: travel.id })] })
    renderWithProviders(<TasksPage />, { route: '/tasks' })

    expect(await screen.findByRole('button', { name: /Call mom/ })).toHaveTextContent('14:30')
    expect(screen.getByTitle('Travel')).toBeInTheDocument()
  })

  it('shows overdue tasks and moves one to today', async () => {
    const late = task({ title: 'Pay bill', plannedDate: '2020-01-01' })
    mockApi({ overdue: [late] })
    const move = vi
      .spyOn(tasksApi, 'moveToToday')
      .mockResolvedValue({ ...late, plannedDate: today })
    renderWithProviders(<TasksPage />, { route: '/tasks' })

    const overdue = await screen.findByRole('region', { name: 'Overdue' })
    await userEvent.click(within(overdue).getByRole('button', { name: 'Move to today' }))

    expect(move).toHaveBeenCalledWith(late.id)
  })

  it('labels overdue week tasks as last week', async () => {
    mockApi({ overdue: [task({ title: 'Plan', horizon: 'WEEK', plannedDate: '2020-01-06' })] })
    renderWithProviders(<TasksPage />, { route: '/tasks' })

    expect(await screen.findByText('Last week')).toBeInTheDocument()
  })

  it('marks a task done from the checkbox', async () => {
    const walk = task({ title: 'Walk' })
    mockApi({ range: [walk] })
    const update = vi.spyOn(tasksApi, 'update').mockResolvedValue({ ...walk, status: 'DONE' })
    renderWithProviders(<TasksPage />, { route: '/tasks' })

    await userEvent.click(await screen.findByRole('checkbox', { name: 'Mark “Walk” as done' }))

    expect(update).toHaveBeenCalledWith(walk.id, { status: 'DONE' })
  })

  it('shows an empty state with a button to create the first task', async () => {
    mockApi()
    renderWithProviders(<TasksPage />, { route: '/tasks' })

    expect(await screen.findByText('Nothing planned for this day.')).toBeInTheDocument()
    await userEvent.click(screen.getAllByRole('button', { name: 'New task' })[1])
    expect(screen.getByRole('dialog', { name: 'New task' })).toBeInTheDocument()
  })

  it('creates a task for the viewed day from the drawer', async () => {
    mockApi()
    const create = vi.spyOn(tasksApi, 'create').mockResolvedValue(task({}))
    renderWithProviders(<TasksPage />, { route: '/tasks' })

    await userEvent.click((await screen.findAllByRole('button', { name: 'New task' }))[0])
    await userEvent.type(screen.getByLabelText('Title'), 'Buy flowers')
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))

    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Buy flowers',
        horizon: 'DAY',
        plannedDate: today,
        status: 'TODO',
      }),
    )
  })

  it('requires a title', async () => {
    mockApi()
    const create = vi.spyOn(tasksApi, 'create')
    renderWithProviders(<TasksPage />, { route: '/tasks' })

    await userEvent.click((await screen.findAllByRole('button', { name: 'New task' }))[0])
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))

    expect(await screen.findByText('This field is required')).toBeInTheDocument()
    expect(create).not.toHaveBeenCalled()
  })

  it('deletes a task only after confirming', async () => {
    const walk = task({ title: 'Walk' })
    mockApi({ range: [walk] })
    const remove = vi.spyOn(tasksApi, 'remove').mockResolvedValue()
    renderWithProviders(<TasksPage />, { route: '/tasks' })

    await userEvent.click(await screen.findByRole('button', { name: /Walk/ }))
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
    renderWithProviders(<TasksPage />, { route: '/tasks' })

    await userEvent.click((await screen.findAllByRole('button', { name: 'New task' }))[0])
    await userEvent.type(screen.getByLabelText('Title'), 'X')
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))

    expect((await screen.findAllByRole('alert'))[0]).toHaveTextContent(
      'This category is not available',
    )
  })
})

describe('TasksPage – other views', () => {
  it('filters by status', async () => {
    mockApi({ range: [task({ title: 'Open one' }), task({ title: 'Finished', status: 'DONE' })] })
    renderWithProviders(<TasksPage />, { route: '/tasks' })
    await screen.findByRole('button', { name: /Open one/ })

    await userEvent.selectOptions(screen.getByLabelText('Status'), 'DONE')

    expect(screen.queryByRole('button', { name: /Open one/ })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Finished/ })).toBeInTheDocument()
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

  it('sends old addresses of the week to its page', async () => {
    mockApi()
    renderWithProviders(
      <Routes>
        <Route path="/tasks" element={<TasksPage />} />
        <Route path="/week" element={<WeekPage />} />
      </Routes>,
      { route: '/tasks?view=week&date=2026-12-09' },
    )
    expect(await screen.findByRole('heading', { name: 'Mon 7' })).toBeInTheDocument()
  })

  it('opens a new task for the clicked day in the week view', async () => {
    mockApi()
    const create = vi.spyOn(tasksApi, 'create').mockResolvedValue(task({}))
    renderWithProviders(<WeekPage />, { route: '/week?date=2026-12-09' })

    await userEvent.click(await screen.findByRole('button', { name: 'Add a task on 11 December' }))
    await userEvent.type(screen.getByLabelText('Title'), 'Dinner')
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))

    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({ horizon: 'DAY', plannedDate: '2026-12-11', title: 'Dinner' }),
    )
  })

  it('shows at most three tasks per month cell and a “more” link', async () => {
    const day = '2026-12-09'
    mockApi({ range: ['a', 'b', 'c', 'd'].map((title) => task({ title, plannedDate: day })) })
    renderWithProviders(<TasksPage />, { route: `/tasks?view=month&date=${day}` })

    expect(await screen.findByRole('button', { name: '+1 more' })).toBeInTheDocument()
    expect(screen.getByRole('table')).toBeInTheDocument()
  })

  it('lists inbox tasks and schedules one through the drawer', async () => {
    const someday = task({ title: 'Someday', horizon: 'NONE', plannedDate: null })
    mockApi({ inbox: [someday] })
    const update = vi.spyOn(tasksApi, 'update').mockResolvedValue(someday)
    renderWithProviders(<TasksPage />, { route: '/tasks?view=inbox' })

    await userEvent.click(await screen.findByRole('button', { name: 'Schedule' }))
    expect(screen.getByLabelText('Date')).toHaveValue(today)
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))

    expect(update).toHaveBeenCalledWith(
      someday.id,
      expect.objectContaining({ horizon: 'DAY', plannedDate: today }),
    )
  })

  it('shows an empty inbox message', async () => {
    mockApi()
    renderWithProviders(<TasksPage />, { route: '/tasks?view=inbox' })

    expect(await screen.findByText(/inbox is empty/)).toBeInTheDocument()
  })
})
