import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '@/lib/apiClient'
import { renderWithProviders, sampleMe } from '@/test/renderApp'
import { authApi, meApi } from './api'
import LoginPage from './LoginPage'

afterEach(() => vi.restoreAllMocks())

function setup(registrationEnabled = false) {
  vi.spyOn(authApi, 'config').mockResolvedValue({ registrationEnabled })
  return renderWithProviders(
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={<p>home page</p>} />
      <Route path="/tasks" element={<p>tasks page</p>} />
    </Routes>,
    { route: '/login' },
  )
}

describe('LoginPage', () => {
  it('shows required-field errors without calling the API', async () => {
    vi.spyOn(meApi, 'get').mockResolvedValue(null)
    const login = vi.spyOn(authApi, 'login')
    setup()

    await userEvent.click(screen.getByRole('button', { name: 'Log in' }))

    expect(await screen.findAllByText('This field is required')).toHaveLength(2)
    expect(login).not.toHaveBeenCalled()
  })

  it('shows the translated message for invalid credentials', async () => {
    vi.spyOn(meApi, 'get').mockResolvedValue(null)
    vi.spyOn(authApi, 'login').mockRejectedValue(new ApiError(401, 'INVALID_CREDENTIALS'))
    setup()

    await userEvent.type(screen.getByLabelText('Email'), 'me@example.com')
    await userEvent.type(screen.getByLabelText('Password'), 'wrong')
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password')
  })

  it('signs in and goes to the dashboard', async () => {
    const get = vi.spyOn(meApi, 'get').mockResolvedValueOnce(null).mockResolvedValue(sampleMe)
    const login = vi.spyOn(authApi, 'login').mockResolvedValue(undefined)
    setup()

    await userEvent.type(screen.getByLabelText('Email'), 'me@example.com')
    await userEvent.type(screen.getByLabelText('Password'), 'secret-password')
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }))

    expect(await screen.findByText('home page')).toBeInTheDocument()
    expect(login).toHaveBeenCalledWith('me@example.com', 'secret-password')
    expect(get).toHaveBeenCalled()
  })

  it('shows the create-account link only when registration is enabled', async () => {
    vi.spyOn(meApi, 'get').mockResolvedValue(null)
    setup(true)

    expect(await screen.findByRole('link', { name: 'Create account' })).toBeInTheDocument()
  })

  it('hides the create-account link when registration is disabled', async () => {
    vi.spyOn(meApi, 'get').mockResolvedValue(null)
    const config = vi.spyOn(authApi, 'config').mockResolvedValue({ registrationEnabled: false })
    setup(false)

    await waitFor(() => expect(config).toHaveBeenCalled())
    expect(screen.queryByRole('link', { name: 'Create account' })).not.toBeInTheDocument()
  })
})
