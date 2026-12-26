import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { meApi } from '@/features/auth/api'
import { todayIn } from '@/features/tasks/dates'
import { renderWithProviders, sampleMe } from '@/test/renderApp'
import ChallengesPage from './ChallengesPage'
import { challengesApi } from './api'
import type { Challenge } from './api'
import { dayToSave, firstOpenDay, shiftDay } from './days'

const today = todayIn(sampleMe.timeZone)
const yesterday = shiftDay(today, -1)
const challenge = (overrides: Partial<Challenge> = {}): Challenge => ({
  id: 'c1',
  name: 'Ten days',
  description: null,
  startDate: yesterday,
  lastDay: shiftDay(yesterday, 9),
  durationDays: 10,
  strict: true,
  status: 'ACTIVE',
  dayNumber: 2,
  completedDays: 0,
  rules: [{ id: 'r1', text: 'Read', habitKey: 'READ', doneDates: [] }],
  ...overrides,
})

beforeEach(() => {
  vi.spyOn(meApi, 'get').mockResolvedValue(sampleMe)
})
afterEach(() => vi.restoreAllMocks())

describe('ChallengesPage', () => {
  it('lets yesterday be saved, but no earlier day', async () => {
    vi.spyOn(challengesApi, 'list').mockResolvedValue([challenge()])
    const setKept = vi.spyOn(challengesApi, 'setKept').mockResolvedValue(undefined)
    renderWithProviders(<ChallengesPage />)

    expect(await screen.findByText(/Yesterday is not finished/)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Previous day' }))
    expect(screen.getByRole('button', { name: 'Previous day' })).toBeDisabled()
    await userEvent.click(screen.getByRole('checkbox', { name: /Read/ }))

    expect(setKept).toHaveBeenCalledWith('c1', 'r1', yesterday, true)
  })

  it('starts the 75 days with rules that follow the habits', async () => {
    vi.spyOn(challengesApi, 'list').mockResolvedValue([])
    const create = vi.spyOn(challengesApi, 'create').mockResolvedValue(challenge())
    renderWithProviders(<ChallengesPage />)

    await userEvent.click(await screen.findByRole('button', { name: 'Start the 75 days' }))
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Save' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(create).toHaveBeenCalledWith({
      name: '75 days challenge',
      description: null,
      startDate: today,
      durationDays: 75,
      strict: true,
      rules: [
        { text: 'Workout', habitKey: 'WORKOUT' },
        { text: 'Read', habitKey: 'READ' },
        { text: 'Drink 2 l of water', habitKey: 'WATER' },
        { text: 'Eat well', habitKey: null },
        { text: 'No negativity', habitKey: null },
      ],
    })
  })
})

describe('open days', () => {
  it('depend on strictness', () => {
    const long = challenge({ startDate: '2026-12-01' })
    expect(firstOpenDay(long, '2026-12-05')).toBe('2026-12-04')
    expect(firstOpenDay({ ...long, strict: false }, '2026-12-05')).toBe('2026-12-01')
    expect(firstOpenDay(long, '2026-12-01')).toBe('2026-12-01')
    expect(dayToSave(long, '2026-12-01')).toBeNull()
    expect(dayToSave(long, '2026-12-05')).toBe('2026-12-04')
    expect(dayToSave({ ...long, strict: false }, '2026-12-05')).toBeNull()
  })
})
