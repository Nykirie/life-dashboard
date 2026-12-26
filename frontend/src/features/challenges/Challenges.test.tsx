import { screen, within } from '@testing-library/react'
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
})

describe('a finished challenge', () => {
  it('starts again only after a warning that its days are deleted', async () => {
    vi.spyOn(challengesApi, 'list').mockResolvedValue([challenge({ status: 'FAILED' })])
    const restart = vi.spyOn(challengesApi, 'restart').mockResolvedValue(challenge())
    renderWithProviders(<ChallengesPage />)

    await userEvent.click(await screen.findByRole('button', { name: 'Start again from today' }))
    expect(restart).not.toHaveBeenCalled()
    const dialog = within(screen.getByRole('alertdialog', { name: 'Start again?' }))
    await userEvent.click(dialog.getByRole('button', { name: 'Start again from today' }))
    expect(restart.mock.calls[0][0]).toBe('c1')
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
