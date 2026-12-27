import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { meApi } from '@/features/auth/api'
import { todayIn } from '@/features/tasks/dates'
import { renderWithProviders, sampleMe } from '@/test/renderApp'
import ChallengesPage from './ChallengesPage'
import { challengesApi } from './api'
import type { Challenge } from './api'
import { dayToSave, firstOpenDay, isComplete, shiftDay } from './days'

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
  rules: [{ id: 'r1', text: 'Read', habitKey: 'READ', countsFrom: null, doneDates: [] }],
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

describe('a challenge with locked past days', () => {
  it('is only shown, without the reminder for yesterday', async () => {
    vi.spyOn(meApi, 'get').mockResolvedValue({ ...sampleMe, editPastDays: false })
    vi.spyOn(challengesApi, 'list').mockResolvedValue([challenge()])
    renderWithProviders(<ChallengesPage />)

    expect(await screen.findByRole('checkbox', { name: /Read/ })).toBeDisabled()
    expect(screen.queryByText(/Yesterday is not finished/)).not.toBeInTheDocument()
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

describe('own challenges', () => {
  it('are made with a number of days and rules', async () => {
    vi.spyOn(challengesApi, 'list').mockResolvedValue([])
    const create = vi.spyOn(challengesApi, 'create').mockResolvedValue(challenge())
    renderWithProviders(<ChallengesPage />)

    await userEvent.click(await screen.findByRole('button', { name: 'New challenge' }))
    await userEvent.type(screen.getByLabelText('Name'), 'Calm')
    await userEvent.clear(screen.getByLabelText('Days'))
    await userEvent.type(screen.getByLabelText('Days'), '21')
    await userEvent.type(screen.getByLabelText('Rule 1'), 'Tea')
    await userEvent.click(screen.getByRole('button', { name: 'Add rule' }))
    await userEvent.type(screen.getByLabelText('Rule 2'), 'Read')
    await userEvent.selectOptions(screen.getByLabelText('Habit for rule 2'), 'READ')
    await userEvent.click(screen.getByRole('button', { name: 'Save challenge' }))

    expect(create).toHaveBeenCalledWith({
      name: 'Calm',
      description: null,
      startDate: today,
      durationDays: 21,
      strict: false,
      rules: [
        { id: undefined, text: 'Tea', habitKey: null },
        { id: undefined, text: 'Read', habitKey: 'READ' },
      ],
    })
  })

  it('stand next to each other and are changed without losing a rule', async () => {
    vi.spyOn(challengesApi, 'list').mockResolvedValue([
      challenge(),
      challenge({ id: 'c2', name: 'Calm' }),
    ])
    const save = vi.spyOn(challengesApi, 'save').mockResolvedValue(challenge())
    renderWithProviders(<ChallengesPage />)

    expect(await screen.findByText('2 running')).toBeInTheDocument()
    const calm = within(screen.getByRole('region', { name: 'Calm' }))
    await userEvent.click(calm.getByRole('button', { name: 'Edit' }))
    await userEvent.clear(screen.getByLabelText('Days'))
    await userEvent.type(screen.getByLabelText('Days'), '40')
    await userEvent.click(screen.getByRole('button', { name: 'Save challenge' }))

    expect(save).toHaveBeenCalledWith(
      'c2',
      expect.objectContaining({
        durationDays: 40,
        rules: [{ id: 'r1', text: 'Read', habitKey: 'READ' }],
      }),
    )
  })

  it('do not ask for a rule before the day it was added', () => {
    const [rule] = challenge().rules
    const later = challenge({
      rules: [
        { ...rule, doneDates: [yesterday] },
        { ...rule, id: 'r2', countsFrom: today },
      ],
    })
    expect(isComplete(later, yesterday)).toBe(true)
    expect(isComplete(later, today)).toBe(false)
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
