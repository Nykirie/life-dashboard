import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { meApi } from '@/features/auth/api'
import { bodyApi } from '@/features/body/api'
import { todayIn } from '@/features/tasks/dates'
import { renderWithProviders, sampleMe } from '@/test/renderApp'
import FitnessPage from './FitnessPage'
import StretchingPage from './StretchingPage'
import { fitnessApi } from './api'
import type { Plan, Workout } from './api'
import { nextPlan } from './suggest'

const plan = (id: string, name: string): Plan => ({
  id,
  name,
  exercises: [{ name: 'Squat', sets: 4, reps: 12 }],
  weekdays: [],
})
const plans = [plan('a', 'Day 1'), plan('b', 'Day 2')]
const workout = (planId: string | null): Workout => ({
  id: `w-${planId}`,
  date: '2026-12-01',
  title: 'Done',
  planId,
  durationMinutes: null,
  notes: null,
  exercises: [],
})
const today = todayIn(sampleMe.timeZone)

beforeEach(() => {
  vi.spyOn(meApi, 'get').mockResolvedValue(sampleMe)
  vi.spyOn(fitnessApi, 'plans').mockResolvedValue(plans)
  vi.spyOn(fitnessApi, 'workouts').mockResolvedValue([workout('a')])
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
  it('suggests the next day and fills in the last weight', async () => {
    const save = vi.spyOn(fitnessApi, 'saveWorkout').mockResolvedValue(workout('b'))
    renderWithProviders(<FitnessPage />)

    await userEvent.click(await screen.findByRole('button', { name: 'Log it' }))
    const form = within(screen.getByRole('dialog'))
    expect(form.getByLabelText('Weight, kg')).toHaveValue(40)
    await userEvent.click(form.getByRole('button', { name: 'Save workout' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(save).toHaveBeenCalledWith(undefined, {
      date: today,
      title: 'Day 2',
      planId: 'b',
      durationMinutes: null,
      notes: null,
      exercises: [{ name: 'Squat', sets: 4, reps: 12, weightKg: 40 }],
    })
  })

  it('puts a training day on days of the week', async () => {
    const save = vi.spyOn(fitnessApi, 'savePlan').mockResolvedValue(plans[0])
    vi.spyOn(fitnessApi, 'plans').mockResolvedValue([{ ...plans[0], weekdays: ['FRIDAY'] }])
    renderWithProviders(<FitnessPage />)

    expect(await screen.findByText('Fri')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Edit Day 1' }))
    const form = within(screen.getByRole('dialog'))
    await userEvent.click(form.getByRole('button', { name: 'Fri', pressed: true }))
    await userEvent.click(form.getByRole('button', { name: 'Mon', pressed: false }))
    await userEvent.click(form.getByRole('button', { name: 'Save training day' }))

    expect(save).toHaveBeenCalledWith('a', expect.objectContaining({ weekdays: ['MONDAY'] }))
  })

  it('describes the progress of an exercise', async () => {
    renderWithProviders(<FitnessPage />)

    expect(
      await screen.findByRole('img', { name: /squat, Heaviest weight: .*35 kg; .*40 kg/ }),
    ).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Volume' }))
    expect(screen.getByRole('img', { name: /1,920 kg/ })).toBeInTheDocument()
  })
})

describe('nextPlan', () => {
  it('goes round the program and skips other workouts', () => {
    expect(nextPlan(plans, [])?.id).toBe('a')
    expect(nextPlan(plans, [workout(null), workout('a')])?.id).toBe('b')
    expect(nextPlan(plans, [workout('b')])?.id).toBe('a')
    expect(nextPlan([], [workout('b')])).toBeUndefined()
  })
})

describe('StretchingPage', () => {
  it('filters by part of the body and logs minutes', async () => {
    vi.spyOn(fitnessApi, 'stretches').mockResolvedValue([
      { id: '1', name: 'Cobra', description: null, benefits: null, areas: ['CORE'] },
      { id: '2', name: 'Tilt', description: null, benefits: null, areas: ['NECK'] },
    ])
    vi.spyOn(bodyApi, 'range').mockResolvedValue([
      { date: today, waterMl: 250, sleepHours: null, stretchMinutes: 5 },
    ])
    const save = vi.spyOn(bodyApi, 'save').mockResolvedValue({
      date: today,
      waterMl: 250,
      sleepHours: null,
      stretchMinutes: 15,
    })
    renderWithProviders(<StretchingPage />)

    await userEvent.click(await screen.findByRole('button', { name: 'Neck' }))
    expect(screen.queryByText('Cobra')).not.toBeInTheDocument()
    expect(screen.getByText('Tilt')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'I stretched 10 minutes' }))
    expect(save).toHaveBeenCalledWith(today, {
      waterMl: 250,
      sleepHours: null,
      stretchMinutes: 15,
    })
  })
})
