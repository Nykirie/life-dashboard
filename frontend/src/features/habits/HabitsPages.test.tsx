import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { addDays, format, parseISO } from 'date-fns'
import { Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { meApi } from '@/features/auth/api'
import { dashboardApi } from '@/features/dashboard/api'
import { todayIn } from '@/features/tasks/dates'
import { dashboard, habit, habitMonth, habitToday, habitYear } from '@/test/habitData'
import { renderWithProviders, sampleMe } from '@/test/renderApp'
import HabitDetailPage from './HabitDetailPage'
import HabitsManagePage from './HabitsManagePage'
import HabitsPage from './HabitsPage'
import { habitsApi } from './api'
import type { Habit } from './types'

const today = todayIn(sampleMe.timeZone)
const run = habit({ id: 'h-run', systemKey: null, name: 'Run', sortOrder: 1 })

function setup(route: string, habits: Habit[] = [habit(), run], me = sampleMe) {
  vi.spyOn(meApi, 'get').mockResolvedValue(me)
  vi.spyOn(habitsApi, 'list').mockResolvedValue(habits)
  vi.spyOn(habitsApi, 'year').mockResolvedValue(habitYear)
  vi.spyOn(dashboardApi, 'get').mockResolvedValue(
    dashboard({ date: today, habits: [habitToday()] }),
  )
  renderWithProviders(
    <Routes>
      <Route path="/habits" element={<HabitsPage />} />
      <Route path="/habits/manage" element={<HabitsManagePage />} />
      <Route path="/habits/:id" element={<HabitDetailPage />} />
    </Routes>,
    { route },
  )
}

afterEach(() => vi.restoreAllMocks())

describe('HabitsPage', () => {
  const row = (h: Habit) => ({
    habit: h,
    doneDates: ['2026-11-02'],
    currentStreak: 2,
    longestStreak: 7,
    done: 12,
    planned: 30,
    monthRate: 40,
  })

  it('corrects a past day in the month grid and locks days before the start', async () => {
    vi.spyOn(habitsApi, 'month').mockResolvedValue(
      habitMonth({ month: '2026-11', habits: [row(habit({ startDate: '2026-11-02' }))] }),
    )
    const setDone = vi.spyOn(habitsApi, 'setDone').mockResolvedValue(undefined)
    setup('/habits?month=2026-11')

    const done = await screen.findByRole('button', { name: 'Read, 2 November' })
    expect(screen.getByText('12 of 30 days')).toBeInTheDocument()
    expect(screen.getByText(/The whole month has 30 days/)).toBeInTheDocument()
    expect(done).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Read, 1 November' })).toBeDisabled()

    await userEvent.click(screen.getByRole('button', { name: 'Read, 3 November' }))
    expect(setDone).toHaveBeenCalledWith('h-read', '2026-11-03', true)
  })

  it('locks every day when past days are locked', async () => {
    vi.spyOn(habitsApi, 'month').mockResolvedValue(
      habitMonth({ month: '2026-11', habits: [row(habit({ startDate: '2026-11-02' }))] }),
    )
    setup('/habits?month=2026-11', undefined, { ...sampleMe, editPastDays: false })

    expect(await screen.findByRole('button', { name: 'Read, 3 November' })).toBeDisabled()
    expect(await screen.findByRole('checkbox', { name: 'Read' })).toBeDisabled()
  })

  it('locks future days', async () => {
    const tomorrow = addDays(parseISO(today), 1)
    vi.spyOn(habitsApi, 'month').mockResolvedValue(
      habitMonth({ month: today.slice(0, 7), habits: [row(habit())] }),
    )
    setup('/habits')
    await screen.findByRole('button', { name: `Read, ${format(parseISO(today), 'd MMMM')}` })

    const cell = screen.queryByRole('button', { name: `Read, ${format(tomorrow, 'd MMMM')}` })
    // On the last day of a month tomorrow is not in the grid at all.
    if (cell) expect(cell).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Next month' })).toBeDisabled()
  })
})

describe('HabitsManagePage', () => {
  it('sends the whole new order when a habit moves', async () => {
    const reorder = vi.spyOn(habitsApi, 'reorder').mockResolvedValue(undefined)
    setup('/habits/manage')

    await userEvent.click(await screen.findByRole('button', { name: 'Move Run up' }))

    expect(reorder).toHaveBeenCalledWith(['h-run', 'h-read'])
  })

  it('creates a weekly habit', async () => {
    const create = vi.spyOn(habitsApi, 'create').mockResolvedValue(run)
    setup('/habits/manage')

    await userEvent.click(await screen.findByRole('button', { name: 'New habit' }))
    const form = within(screen.getByRole('dialog'))
    await userEvent.type(form.getByLabelText('Name'), 'Dance')
    await userEvent.click(form.getByRole('button', { name: 'Use 💃' }))
    await userEvent.selectOptions(form.getByLabelText('How often'), 'WEEKLY_TARGET')
    await userEvent.selectOptions(form.getByLabelText('Times a week'), '2')
    await userEvent.click(form.getByRole('button', { name: 'Save habit' }))

    expect(create).toHaveBeenCalledWith({
      name: 'Dance',
      icon: '💃',
      color: '#4f5d3c',
      frequency: 'WEEKLY_TARGET',
      weeklyTarget: 2,
      startDate: today,
    })
  })

  it('keeps a starter habit translatable when only its colour changes', async () => {
    const update = vi.spyOn(habitsApi, 'update').mockResolvedValue(habit())
    setup('/habits/manage')

    await userEvent.click(await screen.findByRole('button', { name: 'Edit Read' }))
    await userEvent.click(screen.getByRole('button', { name: 'Save habit' }))

    expect(update.mock.calls[0][1]).not.toHaveProperty('name')
  })

  it('deletes only archived habits, after a warning about the history', async () => {
    const remove = vi.spyOn(habitsApi, 'remove').mockResolvedValue(undefined)
    setup('/habits/manage', [habit(), { ...run, archivedAt: '2026-12-01' }])

    await userEvent.click(await screen.findByRole('button', { name: 'Delete Run' }))
    expect(screen.queryByRole('button', { name: 'Delete Read' })).not.toBeInTheDocument()
    const dialog = within(screen.getByRole('alertdialog'))
    expect(dialog.getByText(/every day you checked/)).toBeInTheDocument()
    await userEvent.click(dialog.getByRole('button', { name: 'Delete' }))

    expect(remove).toHaveBeenCalledWith('h-run')
  })
})

describe('HabitDetailPage', () => {
  it('shows streaks and a dash for a period with nothing planned', async () => {
    vi.spyOn(habitsApi, 'stats').mockResolvedValue({
      habit: habit(),
      currentStreak: 4,
      longestStreak: 9,
      rate7: 57,
      rate30: null,
      rate365: 12,
      monthlyRates: [{ month: '2026-12', rate: 30 }],
      heatmap: [{ date: today, done: true }],
    })
    setup('/habits/h-read')

    expect(await screen.findByRole('heading', { name: /Read/ })).toBeInTheDocument()
    expect(screen.getByText('57%')).toBeInTheDocument()
    expect(screen.getByText('—')).toBeInTheDocument()
    expect(
      screen.getByRole('img', { name: 'Done on 1 day in the last 12 months' }),
    ).toBeInTheDocument()
  })
})
