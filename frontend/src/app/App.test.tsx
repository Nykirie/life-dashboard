import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes, useSearchParams } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { meApi } from '@/features/auth/api'
import { renderWithProviders, sampleMe } from '@/test/renderApp'
import AppLayout from './AppLayout'
import ModuleRoute from './ModuleRoute'
import MovedPage from './MovedPage'
import RequireAuth from './RequireAuth'
import { ErrorBoundary } from './ErrorBoundary'

afterEach(() => vi.restoreAllMocks())

/** Two pages in Lifestyle, so there is a menu at the side. */
const withGoals = { ...sampleMe, enabledModules: [...sampleMe.enabledModules, 'goals'] }

const ShownWeek = () => <p>week content {useSearchParams()[0].get('date')}</p>

function setup(route: string) {
  return renderWithProviders(
    <Routes>
      <Route path="/login" element={<p>login page</p>} />
      <Route element={<RequireAuth />}>
        <Route element={<AppLayout />}>
          <Route index element={<p>dashboard content</p>} />
          <Route
            path="/planner"
            element={
              <ModuleRoute module="tasks">
                <p>tasks content</p>
              </ModuleRoute>
            }
          />
          <Route path="/week" element={<ShownWeek />} />
          <Route path="/tasks" element={<MovedPage to="/week" keeps="date" />} />
          <Route
            path="/books"
            element={
              <ModuleRoute module="books">
                <p>books content</p>
              </ModuleRoute>
            }
          />
        </Route>
      </Route>
    </Routes>,
    { route },
  )
}

describe('route protection', () => {
  it('redirects to /login when there is no session', async () => {
    vi.spyOn(meApi, 'get').mockResolvedValue(null)
    setup('/planner')

    expect(await screen.findByText('login page')).toBeInTheDocument()
  })

  it('waits for a server that does not answer and opens by itself', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const get = vi.spyOn(meApi, 'get').mockRejectedValue(new Error('offline'))
    setup('/')
    expect(await screen.findByRole('alert')).toHaveTextContent("This can't be opened right now")

    get.mockResolvedValue(sampleMe)
    await vi.advanceTimersByTimeAsync(5_000)
    expect(await screen.findByText('dashboard content')).toBeInTheDocument()
    vi.useRealTimers()
  })

  it('shows the same page when something breaks while it is drawn', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const Broken = () => {
      throw new Error('broken')
    }
    renderWithProviders(
      <ErrorBoundary>
        <Broken />
      </ErrorBoundary>,
    )
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
  })

  it('renders the layout with navigation for enabled modules only', async () => {
    vi.spyOn(meApi, 'get').mockResolvedValue(withGoals)
    setup('/week')

    const areas = await screen.findByRole('navigation', { name: 'Main navigation' })
    expect(areas).toHaveTextContent('Lifestyle')
    expect(areas).not.toHaveTextContent('Health')
    const pages = screen.getByRole('navigation', { name: 'Lifestyle' })
    expect(pages).toHaveTextContent('Weekly planner')
    expect(pages).not.toHaveTextContent('Vision')
    expect(pages).not.toHaveTextContent('Challenges')
    expect(screen.getByRole('link', { name: 'Settings' })).toBeInTheDocument()
  })

  it('leads an old address to the page that took its place', async () => {
    vi.spyOn(meApi, 'get').mockResolvedValue(sampleMe)
    setup('/tasks?view=day&date=2026-12-09')

    expect(await screen.findByText('week content 2026-12-09')).toBeInTheDocument()
  })

  it('starts a chosen page from its top', async () => {
    vi.spyOn(meApi, 'get').mockResolvedValue(sampleMe)
    const scroll = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    setup('/')
    const area = await screen.findByRole('link', { name: 'Lifestyle' })
    expect(scroll).not.toHaveBeenCalled()

    await userEvent.click(area)
    expect(await screen.findByText('week content')).toBeInTheDocument()
    expect(scroll).toHaveBeenCalledWith(0, 0)
  })

  it('has no side menu on the home screen', async () => {
    vi.spyOn(meApi, 'get').mockResolvedValue(sampleMe)
    setup('/')

    await screen.findByRole('link', { name: 'Lifestyle' })
    expect(screen.queryByRole('navigation', { name: 'Lifestyle' })).not.toBeInTheDocument()
  })

  it('shows module content when the module is enabled', async () => {
    vi.spyOn(meApi, 'get').mockResolvedValue(sampleMe)
    setup('/planner')

    expect(await screen.findByText('tasks content')).toBeInTheDocument()
  })

  it('shows not found for a module that is not enabled', async () => {
    vi.spyOn(meApi, 'get').mockResolvedValue(sampleMe)
    setup('/books')

    expect(await screen.findByText('Page not found')).toBeInTheDocument()
    expect(screen.queryByText('books content')).not.toBeInTheDocument()
  })

  it('switching language saves the locale and translates the interface', async () => {
    vi.spyOn(meApi, 'get').mockResolvedValue(withGoals)
    const update = vi.spyOn(meApi, 'update').mockResolvedValue({ ...withGoals, locale: 'bg' })
    setup('/week')
    await screen.findByRole('navigation', { name: 'Main navigation' })

    await userEvent.click(screen.getByRole('button', { name: 'bg' }))

    expect(update).toHaveBeenCalledWith({ locale: 'bg' })
    expect(await screen.findByRole('link', { name: 'Седмичен планер' })).toBeInTheDocument()
  })
})
