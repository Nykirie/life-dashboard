import { act, fireEvent, screen } from '@testing-library/react'
import { Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { meApi } from '@/features/auth/api'
import { todayIn } from '@/features/tasks/dates'
import { ApiError } from '@/lib/apiClient'
import { habit } from '@/test/habitData'
import { renderWithProviders, sampleMe } from '@/test/renderApp'
import ReflectionPage from './ReflectionPage'
import { ReflectionPrompt } from './ReflectionPrompt'
import ReflectionsPage from './ReflectionsPage'
import { reflectionsApi } from './api'
import type { Reflection } from './api'
import { isMonth, monthToReflectOn, shiftMonth } from './months'

const march: Reflection = {
  month: '2026-03',
  text: { highlights: 'Sea', challenges: '', reflection: '' },
  summary: {
    habitRates: [{ habit: habit(), done: 4, planned: 5, rate: 80 }],
    tasksDone: 12,
    goalsCompleted: [],
    averageMood: 4.3,
    averageEnergy: null,
  },
}

const renderPages = (route: string) =>
  renderWithProviders(
    <Routes>
      <Route path="/reflections" element={<ReflectionsPage />} />
      <Route path="/reflections/:month" element={<ReflectionPage />} />
    </Routes>,
    { route },
  )

const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms))

beforeEach(() => {
  vi.spyOn(meApi, 'get').mockResolvedValue({
    ...sampleMe,
    enabledModules: ['tasks', 'habits', 'mood'],
  })
  vi.spyOn(reflectionsApi, 'get').mockResolvedValue(march)
  vi.spyOn(reflectionsApi, 'list').mockResolvedValue([{ month: '2026-03', preview: 'Sea' }])
})
afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('ReflectionPage', () => {
  it('saves once, a second after the last change', async () => {
    const save = vi.spyOn(reflectionsApi, 'save').mockResolvedValue(undefined)
    renderPages('/reflections/2026-03')
    const box = await screen.findByLabelText('Challenges')
    vi.useFakeTimers()

    fireEvent.change(box, { target: { value: 'Sl' } })
    await wait(600)
    fireEvent.change(box, { target: { value: 'Sleep' } })
    await wait(900)
    expect(save).not.toHaveBeenCalled()
    await wait(200)

    expect(save.mock.calls).toEqual([
      ['2026-03', { highlights: 'Sea', challenges: 'Sleep', reflection: '' }],
    ])
    expect(screen.getByRole('status')).toHaveTextContent('Saved')
  })

  it('saves what is left when the page is closed', async () => {
    const save = vi.spyOn(reflectionsApi, 'save').mockResolvedValue(undefined)
    const { unmount } = renderPages('/reflections/2026-03')

    fireEvent.change(await screen.findByLabelText('Reflection'), { target: { value: 'Rest' } })
    unmount()

    await vi.waitFor(() =>
      expect(save).toHaveBeenCalledWith('2026-03', expect.objectContaining({ reflection: 'Rest' })),
    )
  })

  it('keeps the text and offers another try when saving fails', async () => {
    const save = vi
      .spyOn(reflectionsApi, 'save')
      .mockRejectedValueOnce(new ApiError(500, 'INTERNAL_ERROR'))
      .mockResolvedValue(undefined)
    renderPages('/reflections/2026-03')
    const box = await screen.findByLabelText('Highlights')

    fireEvent.change(box, { target: { value: 'Sea and sun' } })
    fireEvent.blur(box)
    fireEvent.click(await screen.findByRole('button', { name: 'Save again' }))

    await vi.waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Saved'))
    expect(save).toHaveBeenCalledTimes(2)
    expect(box).toHaveValue('Sea and sun')
  })

  it('shows the month in numbers for the enabled modules only', async () => {
    renderPages('/reflections/2026-03')

    expect(await screen.findByText('4.3')).toBeInTheDocument()
    expect(screen.getByText('12')).toBeInTheDocument()
    expect(screen.getByText('80%')).toBeInTheDocument()
    expect(screen.queryByText('goals completed')).not.toBeInTheDocument()
  })

  it('leads a wrong month back to the list, which always offers this month', async () => {
    renderPages('/reflections/2999-01')

    expect(await screen.findByRole('link', { name: /March 2026.*Sea/ })).toBeInTheDocument()
    const current = todayIn(sampleMe.timeZone).slice(0, 7)
    expect(screen.getAllByRole('link')[0]).toHaveAttribute('href', `/reflections/${current}`)
    // Months without a text are not listed, except the one it is time to look back on.
    const looksBack = monthToReflectOn(todayIn(sampleMe.timeZone))
    expect(screen.getAllByRole('link')).toHaveLength(looksBack && looksBack !== current ? 3 : 2)
  })
})

describe('ReflectionPrompt', () => {
  it('invites to look back until the month is written', async () => {
    const { unmount } = renderWithProviders(<ReflectionPrompt today="2026-05-02" />)
    expect(await screen.findByRole('link', { name: /for April/ })).toHaveAttribute(
      'href',
      '/reflections/2026-04',
    )
    unmount()

    renderWithProviders(<ReflectionPrompt today="2026-04-01" />)
    await act(async () => {})
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })
})

describe('months', () => {
  it.each([
    ['2026-12-28', null],
    ['2026-12-29', '2026-12'],
    ['2027-01-01', '2026-12'],
    ['2027-01-05', '2026-12'],
    ['2027-01-06', null],
    ['2027-02-26', '2027-02'],
  ])('on %s looks back on %s', (today, month) => expect(monthToReflectOn(today)).toBe(month))

  it('moves over the new year and checks addresses', () => {
    expect(shiftMonth('2027-01', -1)).toBe('2026-12')
    expect(isMonth('2026-13', '2027-01')).toBe(false)
    expect(isMonth('2027-02', '2027-01')).toBe(false)
    expect(isMonth('2027-01', '2027-01')).toBe(true)
  })
})
