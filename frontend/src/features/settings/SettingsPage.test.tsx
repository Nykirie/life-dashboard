import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '@/lib/apiClient'
import { renderWithProviders, sampleMe } from '@/test/renderApp'
import { meApi } from '@/features/auth/api'
import { challengesApi } from '@/features/challenges/api'
import { AccountPage, PreferencesPage } from './SettingsPage'

afterEach(() => vi.restoreAllMocks())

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
    await userEvent.click(screen.getByRole('button', { name: 'Save settings' }))

    expect(await screen.findAllByText('Saved')).not.toHaveLength(0)
    expect(update).toHaveBeenCalledWith(expect.objectContaining({ weekStart: 'SUNDAY' }))
  })

  it('switches the challenges on without starting one', async () => {
    vi.spyOn(meApi, 'get').mockResolvedValue(sampleMe)
    const create = vi.spyOn(challengesApi, 'create')
    const update = vi
      .spyOn(meApi, 'update')
      .mockResolvedValue({ ...sampleMe, showChallenges: true })
    renderWithProviders(<PreferencesPage />)

    const toggle = await screen.findByRole('switch', { name: 'Challenges' })
    await userEvent.click(toggle)

    await waitFor(() => expect(toggle).toBeChecked())
    expect(update.mock.calls[0][0]).toEqual({ showChallenges: true })
    expect(create).not.toHaveBeenCalled()
  })

  it('locks the past days', async () => {
    vi.spyOn(meApi, 'get').mockResolvedValue(sampleMe)
    const update = vi.spyOn(meApi, 'update').mockResolvedValue({ ...sampleMe, editPastDays: false })
    renderWithProviders(<PreferencesPage />)

    const toggle = await screen.findByRole('switch', { name: 'Can I change past days?' })
    expect(toggle).toBeChecked()
    await userEvent.click(toggle)

    await waitFor(() => expect(toggle).not.toBeChecked())
    expect(update.mock.calls[0][0]).toEqual({ editPastDays: false })
    expect(screen.getByText(/only on the Dashboard and only for today/)).toBeInTheDocument()
  })

  it('saves the height for the BMI', async () => {
    vi.spyOn(meApi, 'get').mockResolvedValue(sampleMe)
    const update = vi.spyOn(meApi, 'update').mockResolvedValue({ ...sampleMe, heightCm: 167 })
    renderWithProviders(<PreferencesPage />)

    await userEvent.type(await screen.findByLabelText('Height, cm'), '167')
    await userEvent.click(screen.getByRole('button', { name: 'Save height' }))

    expect(await screen.findByRole('status')).toHaveTextContent('Saved')
    expect(update.mock.calls[0][0]).toEqual({ heightCm: 167 })
  })

  it('switches the vision board on', async () => {
    vi.spyOn(meApi, 'get').mockResolvedValue(sampleMe)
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
