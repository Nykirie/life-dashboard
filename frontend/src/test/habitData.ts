import type { Dashboard } from '@/features/dashboard/types'
import type { Habit, HabitMonth, HabitToday, HabitYear } from '@/features/habits/types'
import type { Task } from '@/features/tasks/types'

export const habit = (overrides: Partial<Habit> = {}): Habit => ({
  id: 'h-read',
  systemKey: 'READ',
  name: null,
  icon: '📖',
  color: '#E0A458',
  frequency: 'DAILY',
  weeklyTarget: null,
  startDate: '2020-01-01',
  archivedAt: null,
  sortOrder: 0,
  ...overrides,
})

export const habitToday = (
  overrides: Partial<Habit> = {},
  state: Partial<Omit<HabitToday, 'habit'>> = {},
): HabitToday => ({
  habit: habit(overrides),
  done: false,
  currentStreak: 0,
  weekCount: null,
  ...state,
})

export const task = (overrides: Partial<Task> = {}): Task => ({
  id: 't-1',
  title: 'Task',
  notes: null,
  horizon: 'DAY',
  plannedDate: '2026-12-09',
  startTime: null,
  status: 'TODO',
  priority: null,
  estimatedMinutes: null,
  categoryId: null,
  completedAt: null,
  sortOrder: 1,
  ...overrides,
})

export const dashboard = (overrides: Partial<Dashboard> = {}): Dashboard => ({
  date: '2026-12-09',
  overdue: [],
  today: [],
  thisWeek: [],
  thisMonth: [],
  habits: [],
  habitProgress: { done: 0, total: 0 },
  thought: null,
  mood: null,
  body: null,
  workedOut: false,
  challenges: [],
  money: { canSpend: null, dueBills: [] },
  monthDots: [],
  ...overrides,
})

export const habitMonth = (overrides: Partial<HabitMonth> = {}): HabitMonth => ({
  month: '2026-12',
  habits: [],
  weeks: [],
  overallRate: null,
  ...overrides,
})

export const habitYear: HabitYear = {
  year: 2026,
  days: [{ date: '2026-01-01', done: 2, planned: 5 }],
  totalDone: 2,
  perfectDays: 0,
  activeDays: 1,
}
