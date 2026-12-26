import { describe, expect, it } from 'vitest'
import { dashboard, habit, habitMonth, habitToday } from '@/test/habitData'
import { toggleInDashboard, toggleInMonth } from './optimistic'

const date = '2026-12-09'

describe('toggleInDashboard', () => {
  const data = dashboard({
    habits: [habitToday({ id: 'daily' }, { currentStreak: 3 })],
    habitProgress: { done: 0, total: 1 },
  })

  it('extends the streak and the progress, and undoing restores both', () => {
    const checked = toggleInDashboard(data, { id: 'daily', date, done: true })
    expect(checked.habits[0]).toMatchObject({ done: true, currentStreak: 4 })
    expect(checked.habitProgress.done).toBe(1)
    expect(toggleInDashboard(checked, { id: 'daily', date, done: false })).toEqual(data)
  })

  it('changes nothing for another day or a repeated check', () => {
    expect(toggleInDashboard(data, { id: 'daily', date: '2026-12-08', done: true })).toBe(data)
    expect(toggleInDashboard(data, { id: 'daily', date, done: false })).toBe(data)
  })

  it('counts a weekly habit in its week, not in the daily progress', () => {
    const weekly = dashboard({
      habits: [
        habitToday({ id: 'w', frequency: 'WEEKLY_TARGET', weeklyTarget: 3 }, { weekCount: 1 }),
      ],
    })
    const checked = toggleInDashboard(weekly, { id: 'w', date, done: true })
    expect(checked.habits[0].weekCount).toBe(2)
    expect(checked.habitProgress.done).toBe(0)
  })
})

describe('toggleInMonth', () => {
  const row = {
    habit: habit({ id: 'daily' }),
    doneDates: ['2026-12-01'],
    currentStreak: 0,
    longestStreak: 1,
    done: 3,
    planned: 30,
    monthRate: 10,
  }
  const month = habitMonth({ habits: [row] })

  it('adds and removes the day, and ignores other months', () => {
    const checked = toggleInMonth(month, { id: 'daily', date, done: true })
    expect(checked.habits[0].doneDates).toEqual(['2026-12-01', date])
    expect(toggleInMonth(checked, { id: 'daily', date, done: false }).habits[0].doneDates).toEqual([
      '2026-12-01',
    ])
    expect(toggleInMonth(month, { id: 'daily', date: '2026-11-30', done: true })).toBe(month)
  })
})
