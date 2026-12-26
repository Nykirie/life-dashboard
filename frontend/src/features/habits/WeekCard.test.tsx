import { screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { habitYear } from '@/test/habitData'
import { renderWithProviders } from '@/test/renderApp'
import { WeekCard } from './WeekCard'
import { habitsApi } from './api'

afterEach(() => vi.restoreAllMocks())

it('adds up a week that lies in two years and leaves out the days to come', async () => {
  vi.spyOn(habitsApi, 'year').mockImplementation(async (year) => ({
    ...habitYear,
    year,
    days:
      year === 2026
        ? [
            { date: '2026-12-27', done: 5, planned: 5 },
            { date: '2026-12-31', done: 4, planned: 5 },
          ]
        : [
            { date: '2027-01-01', done: 2, planned: 5 },
            { date: '2027-01-02', done: 0, planned: 5 },
          ],
  }))
  renderWithProviders(<WeekCard today="2027-01-01" weekStart="MONDAY" />)

  expect(await screen.findByText('6 of 10 habits so far')).toBeInTheDocument()
  expect(screen.getByText('60')).toBeInTheDocument()
  expect(screen.getAllByRole('listitem')).toHaveLength(7)
})
