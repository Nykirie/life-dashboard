import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '@/lib/apiClient'
import { renderWithProviders, sampleMe } from '@/test/renderApp'
import { meApi } from '@/features/auth/api'
import { challengesApi } from '@/features/challenges/api'
import type { Challenge } from '@/features/challenges/api'
import { todayIn } from '@/features/tasks/dates'
import { AccountPage, PreferencesPage } from './SettingsPage'

afterEach(() => vi.restoreAllMocks())

const running: Challenge = {
  id: 'c1',
  name: '75 days challenge',
  description: null,
  startDate: '2026-12-26',
  lastDay: '2027-03-10',
  durationDays: 75,
  strict: true,
  status: 'ACTIVE',
  dayNumber: 1,
  completedDays: 0,
  rules: [],
}

async function setup() {
  vi.spyOn(meApi, 'get').mockResolvedValue(sampleMe)
  renderWithProviders(<AccountPage />)
  await screen.findByRole('heading', { name: 'Change password' })
}

describe('SettingsPage', () => {
  it('shows the email as read-only', async () => {
    await setup()

    expect(screen.getByLabelText('Email')).toHaveAttribute('readonly')
    expect(screen.getByLabelText('Email')).toHaveValue('me@example.com')
  })

  it('rejects a mismatching new password without calling the API', async () => {
    await setup()
    const change = vi.spyOn(meApi, 'changePassword')

    await userEvent.type(screen.getByLabelText('Current password'), 'old-password')
    await userEvent.type(screen.getByLabelText('New password'), 'a-brand-new-password')
    await userEvent.type(screen.getByLabelText('Repeat password'), 'something-different')
    await userEvent.click(screen.getByRole('button', { name: 'Change password' }))

    expect(await screen.findByText('Passwords do not match')).toBeInTheDocument()
    expect(change).not.toHaveBeenCalled()
  })

  it('shows the server error when the current password is wrong', async () => {
    await setup()
    vi.spyOn(meApi, 'changePassword').mockRejectedValue(
      new ApiError(400, 'CURRENT_PASSWORD_INVALID'),
    )

    await userEvent.type(screen.getByLabelText('Current password'), 'wrong-password')
    await userEvent.type(screen.getByLabelText('New password'), 'a-brand-new-password')
    await userEvent.type(screen.getByLabelText('Repeat password'), 'a-brand-new-password')
    await userEvent.click(screen.getByRole('button', { name: 'Change password' }))

    expect(await screen.findByText('Current password is wrong')).toBeInTheDocument()
  })

  it('saves preferences', async () => {
    vi.spyOn(meApi, 'get').mockResolvedValue(sampleMe)
    renderWithProviders(<PreferencesPage />)
    const update = vi.spyOn(meApi, 'update').mockResolvedValue({ ...sampleMe, weekStart: 'SUNDAY' })

    await userEvent.selectOptions(await screen.findByLabelText('Week starts on'), 'SUNDAY')
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))

    expect(await screen.findAllByText('Saved')).not.toHaveLength(0)
    expect(update).toHaveBeenCalledWith(expect.objectContaining({ weekStart: 'SUNDAY' }))
  })

  it('starts the 75 days today when the challenge is switched on', async () => {
    vi.spyOn(meApi, 'get').mockResolvedValue(sampleMe)
    vi.spyOn(challengesApi, 'list').mockResolvedValue([])
    const create = vi.spyOn(challengesApi, 'create').mockResolvedValue(running)
    const update = vi
      .spyOn(meApi, 'update')
      .mockResolvedValue({ ...sampleMe, showChallenges: true })
    renderWithProviders(<PreferencesPage />)

    const toggle = await screen.findByRole('switch', { name: '75 days challenge' })
    await waitFor(() => expect(toggle).toBeEnabled())
    expect(toggle).not.toBeChecked()
    await userEvent.click(toggle)

    await waitFor(() => expect(toggle).toBeChecked())
    expect(create).toHaveBeenCalledWith({
      name: '75 days challenge',
      description: null,
      startDate: todayIn(sampleMe.timeZone),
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
    expect(update).toHaveBeenCalledWith({ showChallenges: true })
  })

  it('stops the running challenge only after asking when it is switched off', async () => {
    vi.spyOn(meApi, 'get').mockResolvedValue({ ...sampleMe, showChallenges: true })
    vi.spyOn(challengesApi, 'list').mockResolvedValue([running])
    const abandon = vi.spyOn(challengesApi, 'abandon').mockResolvedValue(running)
    const update = vi.spyOn(meApi, 'update').mockResolvedValue(sampleMe)
    renderWithProviders(<PreferencesPage />)

    const toggle = await screen.findByRole('switch', { name: '75 days challenge' })
    await waitFor(() => expect(toggle).toBeEnabled())
    await userEvent.click(toggle)
    expect(abandon).not.toHaveBeenCalled()
    await userEvent.click(screen.getByRole('button', { name: 'Stop' }))

    await waitFor(() => expect(update).toHaveBeenCalledWith({ showChallenges: false }))
    expect(abandon).toHaveBeenCalledWith('c1')
  })

  it('switches the vision board on', async () => {
    vi.spyOn(meApi, 'get').mockResolvedValue(sampleMe)
    vi.spyOn(challengesApi, 'list').mockResolvedValue([])
    const update = vi
      .spyOn(meApi, 'update')
      .mockResolvedValue({ ...sampleMe, showVisionBoard: true })
    renderWithProviders(<PreferencesPage />)

    await userEvent.click(await screen.findByRole('switch', { name: 'Vision board' }))

    expect(update.mock.calls[0][0]).toEqual({ showVisionBoard: true })
    await waitFor(() => expect(screen.getByRole('switch', { name: 'Vision board' })).toBeChecked())
  })

  it('preselects the saved language', async () => {
    vi.spyOn(meApi, 'get').mockResolvedValue({ ...sampleMe, locale: 'bg' })
    renderWithProviders(<PreferencesPage />)

    expect(await screen.findByLabelText(/^(Language|Език)$/)).toHaveValue('bg')
  })
})
