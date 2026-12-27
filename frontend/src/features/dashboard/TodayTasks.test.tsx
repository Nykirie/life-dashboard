import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { categoriesApi, tasksApi } from '@/features/tasks/api'
import { ApiError } from '@/lib/apiClient'
import { dashboard, task } from '@/test/habitData'
import { renderWithProviders } from '@/test/renderApp'
import { TodayTasks } from './TodayTasks'

const WEDNESDAY = '2026-12-09'
const SUNDAY = '2026-12-13'

const show = (date: string, data: Parameters<typeof dashboard>[0]) =>
  renderWithProviders(<TodayTasks data={dashboard({ date, ...data })} weekStart="MONDAY" />)
const click = (name: string) => userEvent.click(screen.getByRole('button', { name }))
const choice = (task: string, name: string) =>
  within(screen.getByRole('group', { name: task })).getByRole('button', { name })

beforeEach(() => {
  vi.spyOn(categoriesApi, 'list').mockResolvedValue([])
  vi.spyOn(tasksApi, 'range').mockResolvedValue([])
})
afterEach(() => vi.restoreAllMocks())

describe('Lighten my day', () => {
  const on = (date: string) => [
    task({ id: 'high', title: 'Invoice', priority: 'HIGH', plannedDate: date }),
    task({ id: 'timed', title: 'Pilates', startTime: '18:00:00', plannedDate: date }),
    task({ id: 'plain', title: 'Parcel', plannedDate: date }),
    task({ id: 'done', title: 'Finished', status: 'DONE', plannedDate: date }),
  ]

  it('keeps the important and the timed ones, moves the rest and puts them back', async () => {
    const update = vi.spyOn(tasksApi, 'update').mockResolvedValue(task())
    const late = task({ id: 'late', title: 'Bill', plannedDate: '2026-12-01' })
    vi.spyOn(tasksApi, 'range').mockResolvedValue([task({ id: 'x', plannedDate: '2026-12-10' })])
    show(WEDNESDAY, { today: on(WEDNESDAY), overdue: [late] })

    await click('Lighten my day')
    expect(choice('Invoice', 'Today')).toHaveAttribute('aria-pressed', 'true')
    expect(choice('Parcel', 'Today')).toHaveAttribute('aria-pressed', 'false')
    expect(choice('Parcel', 'This week')).toHaveAttribute('aria-pressed', 'true')
    expect(screen.queryByRole('group', { name: 'Finished' })).toBeNull()
    await userEvent.click(choice('Bill', 'Today'))
    await userEvent.click(choice('Pilates', 'This week'))
    await click('Move 2 tasks')

    expect(await screen.findByText('2 tasks are spread over this week.')).toBeInTheDocument()
    expect(update).toHaveBeenCalledTimes(3)
    // Thursday already has a task, so the first one goes to Friday.
    expect(update).toHaveBeenCalledWith('timed', { horizon: 'DAY', plannedDate: '2026-12-11' })
    expect(update).toHaveBeenCalledWith('plain', { horizon: 'DAY', plannedDate: '2026-12-12' })
    expect(update).toHaveBeenCalledWith('late', { horizon: 'DAY', plannedDate: WEDNESDAY })

    update.mockClear()
    await click('Undo')
    await waitFor(() => expect(update).toHaveBeenCalledTimes(3))
    expect(update).toHaveBeenCalledWith('timed', {
      horizon: 'DAY',
      plannedDate: WEDNESDAY,
      startTime: '18:00:00',
    })
    expect(update).toHaveBeenCalledWith('late', {
      horizon: 'DAY',
      plannedDate: '2026-12-01',
      startTime: null,
    })
  })

  it('moves to next week on the last day of the week', async () => {
    const update = vi.spyOn(tasksApi, 'update').mockResolvedValue(task())
    show(SUNDAY, { today: on(SUNDAY) })

    await click('Lighten my day')
    expect(screen.getByText(/Today is Sunday, so the rest is spread over next week/)).toBeVisible()
    expect(await screen.findByText('Mon, 14 Dec')).toBeInTheDocument()
    await click('Move 1 task')

    expect(await screen.findByText('1 task moved to next week.')).toBeInTheDocument()
    expect(update).toHaveBeenCalledWith(
      'plain',
      expect.objectContaining({ horizon: 'DAY', plannedDate: '2026-12-14' }),
    )
  })

  it('stays open and says why when saving fails', async () => {
    vi.spyOn(tasksApi, 'update').mockRejectedValue(new ApiError(500, 'unexpected'))
    show(WEDNESDAY, { today: on(WEDNESDAY) })

    await click('Lighten my day')
    await click('Move 1 task')

    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Move 1 task' })).toBeEnabled()
  })
})

describe('Empty my head', () => {
  it('makes a task without a day of every line', async () => {
    const create = vi.spyOn(tasksApi, 'create').mockResolvedValue(task())
    show(WEDNESDAY, {})

    await click('Empty my head')
    await click('Make tasks')
    expect(screen.getByRole('alert')).toHaveTextContent('Write at least one thing first')
    expect(create).not.toHaveBeenCalled()

    await userEvent.type(
      screen.getByRole('textbox', { name: /Write everything/ }),
      'One{Enter} {Enter}  Two ',
    )
    await click('Make 2 tasks')

    expect(await screen.findByText(/2 tasks without a day are/)).toBeInTheDocument()
    expect(create.mock.calls.map(([x]) => [x.title, x.horizon, x.plannedDate])).toEqual([
      ['One', 'NONE', null],
      ['Two', 'NONE', null],
    ])
  })

  it('keeps only what is not saved after a failure, also when closed and opened again', async () => {
    vi.spyOn(tasksApi, 'create')
      .mockResolvedValueOnce(task())
      .mockRejectedValue(new ApiError(500, 'unexpected'))
    show(WEDNESDAY, {})

    await click('Empty my head')
    await userEvent.type(screen.getByRole('textbox', { name: /Write everything/ }), 'One{Enter}Two')
    await click('Make 2 tasks')
    expect(await screen.findByRole('button', { name: 'Make 1 task' })).toBeEnabled()

    await click('Cancel')
    await click('Empty my head')
    expect(screen.getByRole('textbox', { name: /Write everything/ })).toHaveValue('Two')
  })
})
