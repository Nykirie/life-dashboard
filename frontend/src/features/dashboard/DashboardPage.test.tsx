import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { meApi } from '@/features/auth/api'
import { fitnessApi } from '@/features/fitness/api'
import { goalsApi } from '@/features/goals/api'
import { habitsApi } from '@/features/habits/api'
import { mealsApi } from '@/features/meals/api'
import type { Meal } from '@/features/meals/api'
import { categoriesApi, tasksApi } from '@/features/tasks/api'
import { todayIn } from '@/features/tasks/dates'
import { thoughtsApi } from '@/features/thoughts/api'
import { visionApi } from '@/features/vision/api'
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

  it('puts the most important tasks first and the done ones last', async () => {
    mockApi({
      today: [
        task({ id: '1', title: 'Done', priority: 'HIGH', status: 'DONE' }),
        task({ id: '2', title: 'Plain' }),
        task({ id: '3', title: 'Low', priority: 'LOW' }),
        task({ id: '4', title: 'High', priority: 'HIGH' }),
      ],
    })
    renderWithProviders(<DashboardPage />)

    const list = await screen.findByRole('region', { name: 'Today' })
    const names = within(list)
      .getAllByRole('checkbox')
      .map((x) => x.getAttribute('aria-label'))
    expect(names.map((x) => x?.match(/High|Low|Plain|Done/)?.[0])).toEqual([
      'High',
      'Low',
      'Plain',
      'Done',
    ])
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

  it('lists every habit once, with the new ones of the challenges in a card of their own', async () => {
    const read = habitToday()
    const water = habitToday({ id: 'h-water', systemKey: 'WATER' })
    const rule = { countsFrom: null, doneDates: [] }
    vi.spyOn(fitnessApi, 'plans').mockResolvedValue([
      { id: 'p', programId: 'g', name: 'Legs', exercises: [], weekdays: [] },
    ])
    vi.spyOn(fitnessApi, 'workouts').mockResolvedValue([])
    vi.spyOn(fitnessApi, 'programs').mockResolvedValue([
      { id: 'g', name: 'Coach', notes: null, enabled: true },
    ])
    vi.spyOn(fitnessApi, 'slots').mockResolvedValue([])
    vi.spyOn(fitnessApi, 'days').mockResolvedValue([])
    vi.spyOn(fitnessApi, 'progress').mockResolvedValue([])
    mockApi(
      {
        habits: [read, water],
        challenges: [
          {
            id: 'c1',
            name: '75 days challenge',
            description: null,
            startDate: today,
            lastDay: today,
            durationDays: 75,
            strict: true,
            status: 'ACTIVE',
            dayNumber: 1,
            completedDays: 0,
            rules: [
              { ...rule, id: 'r1', text: 'Water rule', habitKey: 'WATER' },
              { ...rule, id: 'r2', text: 'Eat well', habitKey: null },
              { ...rule, id: 'r3', text: 'Train', habitKey: 'WORKOUT' },
            ],
          },
        ],
      },
      { ...sampleMe, enabledModules: ['habits', 'fitness', 'challenges'] },
    )
    renderWithProviders(<DashboardPage />)

    const day = within(await screen.findByRole('region', { name: 'My day' }))
    expect(day.getAllByRole('checkbox', { name: 'Drink 2 l of water' })).toHaveLength(1)
    const card = within(screen.getByRole('region', { name: 'Challenges' }))
    expect(card.getByRole('checkbox', { name: 'Eat well' })).toBeInTheDocument()
    expect(card.getByRole('checkbox', { name: /Train/ })).toBeInTheDocument()
    expect(card.queryByRole('checkbox', { name: /Water rule/ })).not.toBeInTheDocument()
    expect(await day.findByText('Next: Legs')).toBeInTheDocument()

    await userEvent.click(day.getByRole('button', { name: 'Log it' }))
    expect(screen.getByRole('dialog', { name: 'New workout' })).toBeInTheDocument()
  })

  it('ticks a planned meal and offers the missing ones', async () => {
    const none = { calories: null, protein: null, carbs: null, fat: null, fiber: null }
    const soup: Meal = {
      id: 'm1',
      date: today,
      mealType: 'LUNCH',
      recipeId: null,
      name: 'Soup',
      servings: 1,
      eaten: false,
      eatenAt: null,
      macros: none,
      total: none,
    }
    vi.spyOn(mealsApi, 'recipes').mockResolvedValue([])
    vi.spyOn(mealsApi, 'week').mockResolvedValue({
      weekStart: today,
      days: [{ date: today, entries: [soup], planned: none, eaten: none }],
      targets: { ...none, calories: 1700 },
    })
    const save = vi.spyOn(mealsApi, 'saveMeal').mockResolvedValue(undefined)
    mockApi({}, { ...sampleMe, enabledModules: ['meals'] })
    renderWithProviders(<DashboardPage />)

    expect(await screen.findByText('0 of 1,700 kcal')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('checkbox', { name: 'Eaten: Soup' }))
    expect(save).toHaveBeenCalledWith(
      'm1',
      expect.objectContaining({ eaten: true, text: 'Soup', mealType: 'LUNCH' }),
    )

    await userEvent.click(screen.getByRole('button', { name: 'Dinner: nothing planned' }))
    expect(screen.getByLabelText('Meal')).toHaveValue('DINNER')
  })

  it('adds the first step of a goal without leaving the page', async () => {
    const goal = {
      id: 'g',
      title: 'See the sea',
      description: null,
      tags: [],
      imageFileId: null,
      targetDate: null,
      completedAt: null,
      steps: [],
    }
    vi.spyOn(goalsApi, 'list').mockResolvedValue([goal])
    const step = { groupTitle: null, text: 'Buy a ticket', done: false }
    const create = vi.spyOn(goalsApi, 'createStep').mockResolvedValue({ ...step, id: 's' })
    mockApi({}, { ...sampleMe, enabledModules: ['goals'] })
    renderWithProviders(<DashboardPage />)

    await userEvent.click(await screen.findByRole('button', { name: /See the sea/ }))
    const form = within(screen.getByRole('dialog'))
    await userEvent.type(form.getAllByRole('textbox')[0], 'Buy a ticket')
    await userEvent.click(form.getByRole('button', { name: 'Save step' }))

    expect(create).toHaveBeenCalledWith('g', step)
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('shows the next step of the active goals and ticks it', async () => {
    const step = { groupTitle: null, done: false }
    const goal = { description: null, tags: [], targetDate: null, imageFileId: null }
    vi.spyOn(goalsApi, 'list').mockResolvedValue([
      {
        ...goal,
        id: 'g1',
        title: 'Be fit',
        completedAt: null,
        steps: [
          { ...step, id: 's1', text: 'Buy shoes', done: true },
          { ...step, id: 's2', text: 'Run 5 km' },
        ],
      },
      { ...goal, id: 'g2', title: 'Old', completedAt: '2026-01-01', steps: [] },
    ])
    const save = vi
      .spyOn(goalsApi, 'saveStep')
      .mockResolvedValue({ ...step, id: 's2', text: 'Run 5 km' })
    mockApi({}, { ...sampleMe, enabledModules: ['goals'] })
    renderWithProviders(<DashboardPage />)

    const card = within(await screen.findByRole('region', { name: 'Goals' }))
    expect(await card.findByText('1 of 2')).toBeInTheDocument()
    expect(card.queryByText('Old')).not.toBeInTheDocument()
    await userEvent.click(card.getByRole('checkbox', { name: 'Run 5 km' }))
    expect(save).toHaveBeenCalledWith('s2', { groupTitle: null, text: 'Run 5 km', done: true })
  })

  it('shows the vision board on top only when it is switched on', async () => {
    const vision = vi.spyOn(visionApi, 'get').mockResolvedValue({ boardImageFileId: 'pic' })
    mockApi()
    const { unmount } = renderWithProviders(<DashboardPage />)
    await screen.findByRole('region', { name: 'Tasks' })
    expect(screen.queryByRole('link', { name: 'Open vision board' })).not.toBeInTheDocument()
    expect(vision).not.toHaveBeenCalled()
    unmount()

    mockApi({}, { ...sampleMe, enabledModules: ['vision'] })
    renderWithProviders(<DashboardPage />)
    expect(await screen.findByRole('link', { name: 'Open vision board' })).toBeInTheDocument()
    await waitFor(() =>
      expect(document.querySelector('img')).toHaveAttribute('src', '/api/v1/files/pic'),
    )
  })

  it('shows only the enabled modules', async () => {
    mockApi({ habits: [habitToday()] }, { ...sampleMe, enabledModules: ['tasks'] })
    renderWithProviders(<DashboardPage />)

    expect(await screen.findByRole('region', { name: 'Tasks' })).toBeInTheDocument()
    expect(screen.queryByRole('checkbox', { name: 'Read' })).not.toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Positive thought' })).not.toBeInTheDocument()
  })
})
