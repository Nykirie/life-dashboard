import { describe, expect, it } from 'vitest'
import {
  isIsoDate,
  monthGrid,
  monthStartOf,
  shiftDate,
  todayIn,
  viewRange,
  weekDays,
  weekStartOf,
} from './dates'

describe('dates', () => {
  it('finds the first day of the week for Monday and Sunday starts', () => {
    expect(weekStartOf('2026-12-09', 'MONDAY')).toBe('2026-12-07')
    expect(weekStartOf('2026-12-09', 'SUNDAY')).toBe('2026-12-06')
    expect(weekStartOf('2026-12-07', 'MONDAY')).toBe('2026-12-07')
  })

  it('lists seven days from the week start', () => {
    const days = weekDays('2026-12-09', 'MONDAY')
    expect(days).toHaveLength(7)
    expect(days[0]).toBe('2026-12-07')
    expect(days[6]).toBe('2026-12-13')
  })

  it('builds a month grid of whole weeks', () => {
    const grid = monthGrid('2026-12-09', 'MONDAY')
    expect(grid[0][0]).toBe('2026-11-30')
    expect(grid[grid.length - 1][6]).toBe('2027-01-03')
    expect(grid.every((w) => w.length === 7)).toBe(true)
  })

  it('loads the month grid for the month view', () => {
    expect(viewRange('month', '2026-12-09', 'MONDAY')).toEqual({
      from: '2026-11-30',
      to: '2027-01-03',
    })
  })

  it('loads the week for the week view', () => {
    expect(viewRange('week', '2026-12-09', 'MONDAY')).toEqual({
      from: '2026-12-07',
      to: '2026-12-13',
    })
  })

  it('loads week and month together for the day view', () => {
    // 2026-12-02 is in the week of Nov 30; WEEK tasks of that week are stored on Nov 30
    expect(viewRange('day', '2026-12-02', 'MONDAY')).toEqual({
      from: '2026-11-30',
      to: '2026-12-31',
    })
  })

  it('shifts by the size of the view', () => {
    expect(shiftDate('day', '2026-12-09', 1)).toBe('2026-12-10')
    expect(shiftDate('week', '2026-12-09', -1)).toBe('2026-12-02')
    expect(shiftDate('month', '2026-12-09', 1)).toBe('2027-01-09')
  })

  it('finds the first of the month', () => {
    expect(monthStartOf('2026-12-31')).toBe('2026-12-01')
  })

  it('validates iso dates', () => {
    expect(isIsoDate('2026-12-09')).toBe(true)
    expect(isIsoDate('2026-13-45')).toBe(false)
    expect(isIsoDate('tomorrow')).toBe(false)
    expect(isIsoDate(null)).toBe(false)
  })

  it('formats today in the given time zone', () => {
    expect(todayIn('Europe/Sofia')).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })
})
