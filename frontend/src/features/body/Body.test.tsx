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
import { weekdayOf } from '@/features/fitness/weekdays'
import BodyPage from './BodyPage'
import { bodyApi } from './api'
import type { BodyDay } from './api'
import { measurementsApi } from './measurements'

const today = todayIn(sampleMe.timeZone)
let stored: BodyDay | null

beforeEach(() => {
  stored = null
  localStorage.clear()
  vi.spyOn(measurementsApi, 'all').mockResolvedValue([])
  vi.spyOn(fitnessApi, 'plans').mockResolvedValue([])
  vi.spyOn(fitnessApi, 'programs').mockResolvedValue([
    { id: 'g', name: 'Coach', notes: null, enabled: true },
  ])
  vi.spyOn(fitnessApi, 'slots').mockResolvedValue([])
  vi.spyOn(fitnessApi, 'days').mockResolvedValue([])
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

  it('shows how the little person felt on a day that is over', async () => {
    const yesterday = shiftDate('day', today, -1)
    vi.spyOn(bodyApi, 'range').mockResolvedValue([
      { date: yesterday, waterMl: 500, sleepHours: 5, stretchMinutes: 0 },
    ])
    vi.spyOn(fitnessApi, 'plans').mockResolvedValue([
      { id: 'p', programId: 'g', name: 'Legs', exercises: [], weekdays: [weekdayOf(yesterday)] },
    ])
    renderWithProviders(<BodyPage />)

    await userEvent.click(await screen.findByRole('button', { name: 'Previous day' }))

    const card = within(await screen.findByRole('region', { name: 'Little me' }))
    expect(await card.findByText('I was sleepy and thirsty.')).toBeInTheDocument()
    expect(card.getByText("I was ready for Legs, but we didn't train.")).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Previous day' }))
    expect(await card.findByText('Nothing is written down for this day.')).toBeInTheDocument()
    expect(card.queryByText(/ready/)).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Today', pressed: false }))
    expect(screen.getByRole('button', { name: 'Today', pressed: true })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Next day' })).toBeDisabled()
  })

  it('gives the little person what it needs today', async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date(`${today}T12:00:00`) })
    stored = { date: today, waterMl: 0, sleepHours: 8, stretchMinutes: 0 }
    vi.spyOn(bodyApi, 'range').mockImplementation(async () => (stored ? [stored] : []))
    vi.spyOn(fitnessApi, 'plans').mockResolvedValue([
      { id: 'p', programId: 'g', name: 'Legs', exercises: [], weekdays: [weekdayOf(today)] },
    ])
    renderWithProviders(<BodyPage />)
    const card = within(await screen.findByRole('region', { name: 'Little me' }))
    expect(card.getByText("I'm thirsty.")).toBeInTheDocument()
    expect(screen.getByText('2 bottles of water')).toBeInTheDocument()

    await userEvent.click(card.getByRole('button', { name: '+1 bottle' }))
    expect(await card.findByText('I feel great!')).toBeInTheDocument()
    expect(screen.getByText('1 bottle of water')).toBeInTheDocument()
    expect(card.queryByRole('button', { name: '+1 bottle' })).not.toBeInTheDocument()

    await userEvent.click(card.getByRole('button', { name: 'Log it' }))
    expect(await screen.findByRole('textbox', { name: 'What' })).toHaveValue('Legs')
    vi.useRealTimers()
  })

  it('dresses for a class of the usual week, but not for stretching', async () => {
    const slot = { regular: true, weekdays: [weekdayOf(today)] }
    vi.spyOn(bodyApi, 'range').mockResolvedValue([])
    vi.spyOn(fitnessApi, 'slots').mockResolvedValue([
      { ...slot, id: 's1', item: { kind: 'STRETCH', title: null, startTime: '09:00' } },
      { ...slot, id: 's2', item: { kind: 'CLASS', title: 'Ann', startTime: '12:00' } },
    ])
    vi.spyOn(fitnessApi, 'workouts').mockResolvedValue([
      {
        id: 'w',
        kind: 'STRETCH',
        date: today,
        title: 'Stretching',
        planId: null,
        durationMinutes: 40,
        distanceKm: null,
        muscles: null,
        notes: null,
        exercises: [],
      },
    ])
    renderWithProviders(<BodyPage />)

    expect(await screen.findByText("I'm ready for a class with Ann!")).toBeInTheDocument()
    const stretching = screen.getByRole('row', { name: /^Stretching/ })
    expect(within(stretching).getAllByRole('cell')[6]).toHaveTextContent('40')
  })

  it('keeps the measurements and shows how they changed', async () => {
    vi.spyOn(meApi, 'get').mockResolvedValue({ ...sampleMe, heightCm: 165 })
    const before = shiftDate('day', today, -7)
    const none = { weightKg: null, bustCm: null, waistCm: null, hipsCm: null }
    const all = vi
      .spyOn(measurementsApi, 'all')
      .mockResolvedValue([{ ...none, date: before, weightKg: 62, waistCm: 70 }])
    const save = vi.spyOn(measurementsApi, 'save').mockResolvedValue(undefined)
    vi.spyOn(bodyApi, 'range').mockResolvedValue([])
    renderWithProviders(<BodyPage />)
    const card = within(await screen.findByRole('region', { name: 'Body measurements' }))
    expect(await card.findByText('62 kg')).toBeInTheDocument()

    await userEvent.click(card.getByRole('button', { name: 'Update' }))
    const weight = card.getByRole('spinbutton', { name: /Weight/ })
    expect(weight).toHaveValue(null)
    expect(weight).toHaveAttribute('placeholder', '62')
    await userEvent.type(weight, '61.4')
    all.mockResolvedValue([
      { ...none, date: before, weightKg: 62, waistCm: 70 },
      { ...none, date: today, weightKg: 61.4 },
    ])
    await userEvent.click(card.getByRole('button', { name: 'Save measurements' }))

    expect(save).toHaveBeenCalledWith(today, { ...none, weightKg: 61.4 })
    expect(await card.findByText('61.4 kg')).toBeInTheDocument()
    expect(card.getByText(/^-0\.6 since/)).toBeInTheDocument()
    expect(card.getByText('70 cm')).toBeInTheDocument()
    expect(card.getByText('22.6')).toBeInTheDocument()
  })

  it('opens a day of the last week from its column', async () => {
    vi.spyOn(bodyApi, 'range').mockResolvedValue([])
    renderWithProviders(<BodyPage />)
    const table = within(await screen.findByRole('table'))
    const columns = table.getAllByRole('button')
    expect(columns).toHaveLength(7)

    await userEvent.click(columns[3])

    expect(table.getAllByRole('button').map((b) => b.getAttribute('aria-pressed'))).toEqual(
      columns.map((_, i) => String(i === 3)),
    )
    expect(screen.getByRole('button', { name: 'Today', pressed: false })).toBeInTheDocument()
    expect(screen.queryByText('Left for today')).not.toBeInTheDocument()
    expect(screen.getByText('Was left')).toBeInTheDocument()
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
  })
})
