import { fireEvent, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { meApi } from '@/features/auth/api'
import { tasksApi } from '@/features/tasks/api'
import { todayIn, weekStartOf } from '@/features/tasks/dates'
import { task } from '@/test/habitData'
import { renderWithProviders, sampleMe } from '@/test/renderApp'
import ReviewPage from './ReviewPage'
import { ReviewPrompt } from './ReviewPrompt'
import { reviewApi } from './api'
import type { WeeklyReview } from './api'
import { focusLines, weekAhead, weekToReview } from './weeks'

const review: WeeklyReview = {
  weekStart: '2026-03-02',
  text: { wentWell: '', toImprove: '', focus: '' },
  previousFocus: 'Sleep more',
  summary: {
    habitRates: [],
    tasksDone: 12,
    averageMood: 4.3,
    averageEnergy: null,
    workouts: 3,
    stretchMinutes: 40,
    averageWaterLiters: 1.5,
    averageSleepHours: 7.5,
    spent: null,
    noSpendDays: 0,
  },
}
const thisWeek = weekStartOf(todayIn(sampleMe.timeZone), 'MONDAY')

beforeEach(() => {
  vi.spyOn(meApi, 'get').mockResolvedValue({
    ...sampleMe,
    enabledModules: ['tasks', 'fitness', 'review'],
  })
  vi.spyOn(reviewApi, 'get').mockResolvedValue(review)
  vi.spyOn(reviewApi, 'save').mockResolvedValue(undefined)
  vi.spyOn(tasksApi, 'range').mockImplementation(async (from) =>
    from === '2026-03-02'
      ? [
          task({ id: 't1', title: 'Call', startTime: '10:00:00' }),
          task({ id: 't2', title: 'Finished', status: 'DONE' }),
          task({ id: 't3', title: 'This month', horizon: 'MONTH' }),
        ]
      : [],
  )
})
afterEach(() => vi.restoreAllMocks())

describe('ReviewPage', () => {
  it('shows the week and moves unfinished tasks on', async () => {
    const update = vi.spyOn(tasksApi, 'update').mockResolvedValue(task())
    renderWithProviders(<ReviewPage />, { route: '/review?week=2026-03-04' })

    expect(await screen.findByText('Sleep more')).toBeInTheDocument()
    expect(screen.getByText('7.5')).toBeInTheDocument()
    expect(screen.queryByText('average mood of 5')).not.toBeInTheDocument()

    await userEvent.click(
      await screen.findByRole('button', { name: 'Move to the next week: Call' }),
    )
    expect(update).toHaveBeenCalledWith('t1', {
      horizon: 'WEEK',
      plannedDate: thisWeek,
      startTime: null,
    })
    expect(screen.queryByText('Finished')).not.toBeInTheDocument()
    expect(screen.queryByText('This month')).not.toBeInTheDocument()
  })

  it('saves the focus and turns its lines into tasks', async () => {
    const create = vi.spyOn(tasksApi, 'create').mockResolvedValue(task())
    renderWithProviders(<ReviewPage />, { route: '/review?week=2026-03-04' })
    const focus = await screen.findByLabelText('Focus for the next week')

    fireEvent.change(focus, { target: { value: '- Rest\n- Read' } })
    fireEvent.blur(focus)
    await userEvent.click(await screen.findByRole('button', { name: 'Add 2 tasks for the week' }))

    await waitFor(() => expect(create).toHaveBeenCalledTimes(2))
    expect(create).toHaveBeenLastCalledWith(
      expect.objectContaining({ title: 'Read', horizon: 'WEEK', plannedDate: thisWeek }),
    )
    expect(reviewApi.save).toHaveBeenCalledWith('2026-03-02', {
      wentWell: '',
      toImprove: '',
      focus: '- Rest\n- Read',
    })
  })
})

describe('ReviewPrompt', () => {
  it('invites on the last day of the week', async () => {
    renderWithProviders(<ReviewPrompt today="2026-03-08" weekStart="MONDAY" />)
    expect(await screen.findByRole('link')).toHaveAttribute('href', '/review?week=2026-03-02')
  })
})

describe('weeks', () => {
  it('looks back on the last day and the day after', () => {
    expect(weekToReview('2026-12-27', 'MONDAY')).toBe('2026-12-21')
    expect(weekToReview('2026-12-28', 'MONDAY')).toBe('2026-12-21')
    expect(weekToReview('2026-12-29', 'MONDAY')).toBeNull()
    expect(weekToReview('2026-12-26', 'SUNDAY')).toBe('2026-12-20')
  })

  it('never moves work into the past', () => {
    expect(weekAhead('2026-12-21', '2026-12-27', 'MONDAY')).toBe('2026-12-28')
    expect(weekAhead('2026-12-21', '2027-01-20', 'MONDAY')).toBe('2027-01-18')
  })

  it('reads the focus line by line', () => {
    expect(focusLines('1. Rest\n\n• Read\n- Read\n2 books')).toEqual(['Rest', 'Read', '2 books'])
  })
})
