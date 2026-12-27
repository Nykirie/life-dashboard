import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { meApi } from '@/features/auth/api'
import { bodyApi } from '@/features/body/api'
import { shiftDate, todayIn } from '@/features/tasks/dates'
import { renderWithProviders, sampleMe } from '@/test/renderApp'
import FitnessPage from './FitnessPage'
import { SavedPrograms } from './SavedPrograms'
import { SavedStretches } from './SavedStretches'
import { fitnessApi } from './api'
import type { Plan, TrainingDay, Workout } from './api'
import { nextPlan } from './suggest'
import { weekdayOf } from './weekdays'

const plan = (id: string, name: string, programId = 'g'): Plan => ({
  id,
  programId,
  name,
  exercises: [{ name: 'Squat', sets: 4, reps: 12 }],
  weekdays: [],
})
const plans = [plan('a', 'Day 1'), plan('b', 'Day 2')]
const workout = (planId: string | null): Workout => ({
  id: `w-${planId}`,
  kind: 'GYM',
  date: '2026-12-01',
  title: 'Done',
  planId,
  durationMinutes: null,
  distanceKm: null,
  notes: null,
  muscles: null,
  exercises: [],
})
const today = todayIn(sampleMe.timeZone)

let chosen: TrainingDay[] = []

beforeEach(() => {
  chosen = []
  vi.spyOn(meApi, 'get').mockResolvedValue(sampleMe)
  vi.spyOn(fitnessApi, 'plans').mockResolvedValue(plans)
  vi.spyOn(fitnessApi, 'programs').mockResolvedValue([
    { id: 'g', name: 'Coach', notes: null, enabled: true },
  ])
  vi.spyOn(fitnessApi, 'slots').mockResolvedValue([])
  vi.spyOn(fitnessApi, 'days').mockImplementation(async () => chosen)
  vi.spyOn(fitnessApi, 'workouts').mockResolvedValue([workout('a')])
  vi.spyOn(fitnessApi, 'exerciseMuscles').mockResolvedValue([])
  vi.spyOn(fitnessApi, 'names').mockResolvedValue([])
  vi.spyOn(fitnessApi, 'exercises').mockResolvedValue([])
  vi.spyOn(fitnessApi, 'stretches').mockResolvedValue([
    { id: '1', name: 'Cobra', description: null, benefits: null, areas: ['CORE'] },
    { id: '2', name: 'Tilt', description: null, benefits: null, areas: ['NECK'] },
    { id: '3', name: 'Doorway', description: null, benefits: null, areas: ['CHEST'] },
  ])
  vi.spyOn(bodyApi, 'range').mockResolvedValue([
    { date: today, waterMl: 250, sleepHours: null, stretchMinutes: 0 },
  ])
  vi.spyOn(fitnessApi, 'progress').mockResolvedValue([
    {
      name: 'squat',
      points: [
        { date: '2026-11-24', sets: 4, reps: 12, maxWeightKg: 35, volume: 1680 },
        { date: '2026-12-01', sets: 4, reps: 12, maxWeightKg: 40, volume: 1920 },
      ],
    },
  ])
})
afterEach(() => vi.restoreAllMocks())

describe('FitnessPage', () => {
  it('takes the next training day of the program with the last weight', async () => {
    chosen = [{ date: today, items: [{ kind: 'GYM', title: null, startTime: null }] }]
    const save = vi.spyOn(fitnessApi, 'saveWorkout').mockResolvedValue(workout('b'))
    renderWithProviders(<FitnessPage />)

    expect(await screen.findByRole('combobox', { name: /from a program/ })).toHaveValue('b')
    await userEvent.click(screen.getByRole('button', { name: 'Log Fitness' }))
    const form = within(screen.getByRole('dialog'))
    expect(form.getByLabelText('Weight, kg')).toHaveValue(40)
    await userEvent.click(form.getByRole('button', { name: 'Save workout' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(save).toHaveBeenCalledWith(undefined, {
      kind: 'GYM',
      date: today,
      title: 'Day 2',
      planId: 'b',
      durationMinutes: null,
      distanceKm: null,
      notes: null,
      muscles: null,
      exercises: [{ name: 'Squat', sets: 4, reps: 12, weightKg: 40 }],
    })
  })

  it('makes a new program and picks its first day', async () => {
    chosen = [{ date: today, items: [{ kind: 'GYM', title: null, startTime: null }] }]
    const added = plan('n', 'Mine', 'g2')
    vi.spyOn(fitnessApi, 'saveProgram').mockImplementation(async () => {
      vi.spyOn(fitnessApi, 'programs').mockResolvedValue([
        { id: 'g', name: 'Coach', notes: null, enabled: true },
        { id: 'g2', name: 'New', notes: null, enabled: true },
      ])
      return { id: 'g2', name: 'New', notes: null, enabled: true }
    })
    const savePlan = vi.spyOn(fitnessApi, 'savePlan').mockImplementation(async () => {
      vi.spyOn(fitnessApi, 'plans').mockResolvedValue([...plans, added])
      return added
    })
    renderWithProviders(<FitnessPage />)

    await userEvent.click(await screen.findByRole('button', { name: 'New program' }))
    await userEvent.type(screen.getByLabelText('Name'), 'New')
    await userEvent.click(screen.getByRole('button', { name: 'Save program' }))
    const form = within(await screen.findByRole('dialog', { name: 'New training day' }))
    await userEvent.type(form.getByLabelText('Name'), 'Mine')
    await userEvent.click(form.getByRole('button', { name: 'Save training day' }))

    await waitFor(() =>
      expect(screen.getByRole('combobox', { name: /from a program/ })).toHaveValue('n'),
    )
    expect(savePlan).toHaveBeenCalledWith(undefined, expect.objectContaining({ programId: 'g2' }))
  })

  it('offers the usual trainings of the day, and a run or a rest instead', async () => {
    const ann = { kind: 'CLASS', title: 'Ann', startTime: '12:00' } as const
    const ben = { kind: 'CLASS', title: 'Ben', startTime: '18:30' } as const
    const weekdays = [weekdayOf(today)]
    vi.spyOn(fitnessApi, 'slots').mockResolvedValue([
      { id: 's2', item: ben, regular: false, weekdays },
      { id: 's1', item: ann, regular: true, weekdays },
    ])
    const save = vi.spyOn(fitnessApi, 'saveDay').mockImplementation(async (day) => {
      chosen = [day]
      return day
    })
    renderWithProviders(<FitnessPage />)
    const card = within(await screen.findByRole('region', { name: /where are you going/ }))
    expect(card.getByRole('button', { name: /Ann\s?12:00/, pressed: true })).toBeInTheDocument()
    expect(card.getByRole('button', { name: /Ben\s?18:30/, pressed: false })).toBeInTheDocument()

    await userEvent.click(card.getByRole('button', { name: /^Running/ }))
    const run = { kind: 'RUN', title: null, startTime: null }
    expect(save.mock.lastCall?.[0]).toEqual({ date: today, items: [ann, run] })
    await userEvent.click(await card.findByRole('button', { name: 'Log Running' }))
    const order = card.getAllByRole('button', { hidden: true }).map((b) => b.textContent)
    expect(order.findIndex((x) => x?.startsWith('Fitness'))).toBeLessThan(
      order.findIndex((x) => x?.startsWith('Running')),
    )
    const form = within(screen.getByRole('dialog'))
    await userEvent.type(form.getByLabelText('Minutes'), '30')
    await userEvent.type(form.getByLabelText('Distance, km'), '5')
    expect(form.getByText('6:00 min/km')).toBeInTheDocument()
    expect(form.queryByText('Exercises')).not.toBeInTheDocument()
    await userEvent.click(form.getByRole('button', { name: 'Cancel' }))

    await userEvent.click(card.getByRole('button', { name: /^Rest/ }))
    expect(save.mock.lastCall?.[0]).toEqual({ date: today, items: [] })
    expect(await card.findByText(/A day for rest/)).toBeInTheDocument()
  })

  it('ticks a class of the week when it was logged', async () => {
    vi.spyOn(fitnessApi, 'slots').mockResolvedValue([
      {
        id: 's',
        item: { kind: 'CLASS', title: 'Ann', startTime: null },
        regular: true,
        weekdays: [weekdayOf(today)],
      },
    ])
    vi.spyOn(fitnessApi, 'workouts').mockResolvedValue([
      { ...workout(null), kind: 'CLASS', date: today, title: 'Strong - Ann', durationMinutes: 55 },
    ])
    renderWithProviders(<FitnessPage />)

    const week = within(await screen.findByRole('region', { name: 'My week' }))
    expect(week.getByRole('button', { name: /Done\s?Ann/ })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Log Ann' })).not.toBeInTheDocument()
  })

  it('adds a training to the usual week', async () => {
    const save = vi.spyOn(fitnessApi, 'saveSlot').mockResolvedValue({
      id: 's',
      item: { kind: 'CLASS', title: 'Ann', startTime: '12:00' },
      regular: false,
      weekdays: ['MONDAY'],
    })
    renderWithProviders(<FitnessPage />)

    await userEvent.click(await screen.findByRole('button', { name: 'Add to the week' }))
    const form = within(screen.getByRole('dialog'))
    expect(form.getByRole('button', { name: 'Save' })).toBeDisabled()
    await userEvent.type(form.getByLabelText('With whom'), 'Ann')
    await userEvent.type(form.getByLabelText('Time'), '12:00')
    await userEvent.click(form.getByRole('button', { name: 'Mon' }))
    await userEvent.click(form.getByRole('button', { name: 'Sometimes' }))
    await userEvent.click(form.getByRole('button', { name: 'Save' }))

    expect(save).toHaveBeenCalledWith(undefined, {
      item: { kind: 'CLASS', title: 'Ann', startTime: '12:00' },
      regular: false,
      weekdays: ['MONDAY'],
    })
  })

  it('shows what got heavier', async () => {
    vi.spyOn(fitnessApi, 'progress').mockResolvedValue([
      {
        name: 'Squat',
        points: [35, 40].map((maxWeightKg, i) => ({
          date: shiftDate('day', today, i - 1),
          sets: 4,
          reps: 12,
          maxWeightKg,
          volume: 0,
        })),
      },
    ])
    renderWithProviders(<FitnessPage />)

    const card = within(await screen.findByRole('region', { name: 'Heavier than before' }))
    expect(card.getByRole('listitem')).toHaveTextContent('Squat35 → 40 kg')
  })

  it('counts a class for the whole body, until something else is chosen', async () => {
    let saved: Workout = { ...workout(null), kind: 'CLASS', date: today, title: 'Ann' }
    vi.spyOn(fitnessApi, 'workouts').mockImplementation(async () => [saved])
    vi.spyOn(fitnessApi, 'saveWorkout').mockImplementation(async (_, input) => {
      saved = { ...saved, ...input }
      return saved
    })
    renderWithProviders(<FitnessPage />)
    const card = within(await screen.findByRole('region', { name: 'What I trained' }))
    expect(card.getByRole('button', { name: /^Calves\s?today/ })).toBeInTheDocument()

    await userEvent.click(screen.getAllByRole('button', { name: /^Edit Ann/ })[0])
    const form = within(screen.getByRole('dialog'))
    await userEvent.click(form.getByRole('button', { name: 'Full body', pressed: true }))
    await userEvent.click(form.getByRole('checkbox', { name: 'Back and biceps' }))
    await userEvent.click(form.getByRole('button', { name: 'Save workout' }))

    await waitFor(() => expect(saved.muscles).toEqual(['TRAPS', 'MID_BACK', 'LATS', 'BICEPS']))
    expect(await card.findByRole('button', { name: /^Calves\s?over 90 days/ })).toBeInTheDocument()
  })

  it('offers nothing from a program that is off', async () => {
    vi.spyOn(fitnessApi, 'programs').mockResolvedValue([
      { id: 'g', name: 'Coach', notes: null, enabled: false },
    ])
    chosen = [{ date: today, items: [{ kind: 'GYM', title: null, startTime: null }] }]
    renderWithProviders(<FitnessPage />)

    expect(await screen.findByText(/Your programs are off/)).toBeInTheDocument()
    expect(screen.queryByRole('option', { name: 'Day 1' })).not.toBeInTheDocument()
  })

  it('shows the names in the language of the page and saves them as written', async () => {
    const day = { ...plan('a', 'Ден 1'), exercises: [{ name: 'Клек', sets: 4, reps: 12 }] }
    vi.spyOn(fitnessApi, 'plans').mockResolvedValue([day])
    vi.spyOn(fitnessApi, 'names').mockResolvedValue([
      { name: 'Ден 1', translation: 'Day one' },
      { name: 'Клек', translation: 'Back squat' },
    ])
    chosen = [{ date: today, items: [{ kind: 'GYM', title: null, startTime: null }] }]
    const save = vi.spyOn(fitnessApi, 'saveWorkout').mockResolvedValue(workout('a'))
    renderWithProviders(<FitnessPage />)

    expect(await screen.findByRole('option', { name: 'Day one' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Log Fitness' }))
    const form = within(screen.getByRole('dialog'))
    expect(form.getByDisplayValue('Back squat')).toBeInTheDocument()
    await userEvent.click(form.getByRole('button', { name: 'Save workout' }))

    await waitFor(() => expect(save).toHaveBeenCalled())
    expect(save.mock.calls[0][1]).toMatchObject({ title: 'Ден 1', exercises: [{ name: 'Клек' }] })
  })

  it('shows the exercises for the chosen muscle, with a tick on the done ones', async () => {
    const exercise = (name: string, mainMuscle: 'CHEST' | 'CALVES') => ({
      id: name,
      name,
      mainMuscle,
      equipment: 'MACHINE' as const,
      sets: 3,
      reps: 10,
      unit: 'REPS' as const,
      howTo: null,
      howToEn: null,
    })
    vi.spyOn(fitnessApi, 'exercises').mockResolvedValue([
      exercise('Bench press', 'CHEST'),
      exercise('Chest fly', 'CHEST'),
      exercise('Archer push-up', 'CHEST'),
      exercise('Calf raise', 'CALVES'),
    ])
    vi.spyOn(fitnessApi, 'workouts').mockResolvedValue([
      {
        ...workout(null),
        date: today,
        exercises: [{ name: 'bench press', sets: 3, reps: 10, weightKg: null }],
      },
    ])
    renderWithProviders(<FitnessPage />)

    await userEvent.click(await screen.findByRole('button', { name: /^Chest/ }))
    await userEvent.click(screen.getByRole('button', { name: 'More exercises' }))
    const dialog = within(screen.getByRole('dialog', { name: 'More exercises: Chest' }))
    const names = await dialog.findAllByRole('heading', { level: 3 })
    expect(names.map((n) => n.textContent)).toEqual(['Bench press', 'Archer push-up', 'Chest fly'])
    const [bench, archer] = dialog.getAllByRole('listitem')
    expect(within(archer).queryByText('Done this week')).not.toBeInTheDocument()
    expect(within(bench).getByText('Done this week')).toBeInTheDocument()
  })

  it('chooses for today the training day that has waited the longest', async () => {
    vi.spyOn(fitnessApi, 'plans').mockResolvedValue([
      { ...plans[0], exercises: [{ name: 'Bench press', sets: 3, reps: 10 }] },
      plans[1],
    ])
    vi.spyOn(fitnessApi, 'workouts').mockResolvedValue([
      {
        ...workout('a'),
        date: shiftDate('day', today, -2),
        exercises: [{ name: 'Squat', sets: 4, reps: 12, weightKg: 40 }],
      },
    ])
    const save = vi.spyOn(fitnessApi, 'saveDay').mockImplementation(async (day) => {
      chosen = [day]
      return day
    })
    renderWithProviders(<FitnessPage />)

    const card = within(await screen.findByRole('region', { name: 'Next time in the gym' }))
    expect(card.getByText('Day 1')).toBeInTheDocument()
    expect(card.getByText(/chest \(over 90 days ago\)/)).toBeInTheDocument()
    await userEvent.click(card.getByRole('button', { name: 'Choose for today' }))

    const item = { kind: 'GYM', title: 'Day 1', startTime: null }
    expect(save.mock.lastCall?.[0]).toEqual({ date: today, items: [item] })
    expect(await card.findByText('Chosen for today')).toBeInTheDocument()
    const todayCard = within(screen.getByRole('region', { name: /where are you going/ }))
    expect(todayCard.getByRole('combobox', { name: /from a program/ })).toHaveValue('a')
    expect(todayCard.queryByRole('button', { name: /^Fitness/ })).not.toBeInTheDocument()
  })

  it('opens a day of the month to correct or delete its workout', async () => {
    vi.spyOn(fitnessApi, 'workouts').mockResolvedValue([
      { ...workout('a'), date: today, title: 'Legs', durationMinutes: 60 },
    ])
    const remove = vi.spyOn(fitnessApi, 'removeWorkout').mockResolvedValue()
    renderWithProviders(<FitnessPage />)

    const card = within(await screen.findByRole('region', { name: /^Trainings,/ }))
    expect(await card.findByRole('button', { name: /, trained$/, pressed: true })).toBeEnabled()
    expect(card.getByText('Legs · 60 min')).toBeInTheDocument()
    await userEvent.click(card.getByRole('button', { name: /^Delete Legs/ }))
    await userEvent.click(
      within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Delete' }),
    )
    expect(remove).toHaveBeenCalledWith('w-a', expect.anything())
  })
})

describe('SavedPrograms', () => {
  it('puts a training day on days of the week', async () => {
    const save = vi.spyOn(fitnessApi, 'savePlan').mockResolvedValue(plans[0])
    vi.spyOn(fitnessApi, 'plans').mockResolvedValue([{ ...plans[0], weekdays: ['FRIDAY'] }])
    renderWithProviders(<SavedPrograms />)

    expect(await screen.findByText('Fri')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Edit Day 1' }))
    const form = within(screen.getByRole('dialog'))
    await userEvent.click(form.getByRole('button', { name: 'Fri', pressed: true }))
    await userEvent.click(form.getByRole('button', { name: 'Mon', pressed: false }))
    await userEvent.click(form.getByRole('button', { name: 'Save training day' }))

    expect(save).toHaveBeenCalledWith('a', expect.objectContaining({ weekdays: ['MONDAY'] }))
  })
})

describe('nextPlan', () => {
  it('goes round the program and skips other workouts', () => {
    expect(nextPlan(plans, [])?.id).toBe('a')
    expect(nextPlan(plans, [workout(null), workout('a')])?.id).toBe('b')
    expect(nextPlan(plans, [workout('b')])?.id).toBe('a')
    expect(nextPlan([], [workout('b')])).toBeUndefined()
  })

  it('stays in the program that was used last', () => {
    const all = [...plans, plan('c', 'Other 1', 'g2'), plan('d', 'Other 2', 'g2')]
    expect(nextPlan(all, [])?.id).toBe('a')
    expect(nextPlan(all, [workout('d'), workout('a')])?.id).toBe('c')
  })
})

describe('stretching', () => {
  it('filters the list by part of the body', async () => {
    renderWithProviders(<SavedStretches />)

    await userEvent.click(await screen.findByRole('button', { name: 'Neck' }))
    expect(screen.queryByText('Cobra')).not.toBeInTheDocument()
    expect(screen.getByText('Tilt')).toBeInTheDocument()
  })

  it('suggests stretches for what was trained today and logs the minutes', async () => {
    vi.spyOn(fitnessApi, 'workouts').mockResolvedValue([
      { ...workout(null), date: today, muscles: ['CHEST'] },
    ])
    const save = vi.spyOn(bodyApi, 'save').mockImplementation(async (date, day) => ({
      date,
      ...day,
    }))
    renderWithProviders(<FitnessPage />)

    await userEvent.click(await screen.findByRole('button', { name: /^Stretching/ }))
    const dialog = within(screen.getByRole('dialog'))
    expect(dialog.getByRole('heading', { name: 'Doorway' })).toBeInTheDocument()
    expect(dialog.queryByRole('heading', { name: 'Cobra' })).not.toBeInTheDocument()
    await userEvent.click(dialog.getByRole('button', { name: 'I stretched 10 minutes' }))
    expect(save).toHaveBeenCalledWith(today, {
      waterMl: 250,
      sleepHours: null,
      stretchMinutes: 10,
    })
  })

  it('suggests some for the whole body when nothing was trained', async () => {
    renderWithProviders(<FitnessPage />)

    await userEvent.click(await screen.findByRole('button', { name: /^Stretching/ }))
    const dialog = within(screen.getByRole('dialog'))
    expect(await dialog.findByText('A few for the whole body.')).toBeInTheDocument()
    expect(dialog.getByRole('heading', { name: 'Doorway' })).toBeInTheDocument()
    expect(dialog.getByRole('heading', { name: 'Cobra' })).toBeInTheDocument()
  })

  it('shows the stretches of a part of the body next to its exercises', async () => {
    renderWithProviders(<FitnessPage />)

    await userEvent.click(await screen.findByRole('button', { name: /^Abs/ }))
    await userEvent.click(screen.getByRole('button', { name: 'More exercises' }))
    const dialog = within(screen.getByRole('dialog'))
    await userEvent.click(dialog.getByRole('button', { name: 'Stretching' }))
    expect(await dialog.findByText('Cobra')).toBeInTheDocument()
    expect(dialog.queryByText('Tilt')).not.toBeInTheDocument()
  })

  it('has only stretches for the neck', async () => {
    renderWithProviders(<FitnessPage />)

    await userEvent.click(await screen.findByRole('button', { name: 'Neck' }))
    await userEvent.click(screen.getByRole('button', { name: 'More exercises' }))
    const dialog = within(screen.getByRole('dialog'))
    expect(await dialog.findByText('Tilt')).toBeInTheDocument()
    expect(dialog.queryByRole('button', { name: 'Exercises' })).not.toBeInTheDocument()
  })
})
