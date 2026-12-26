export type HabitFrequency = 'DAILY' | 'WEEKLY_TARGET'

export interface Habit {
  id: string
  systemKey: string | null
  /** null for a starter habit that was not renamed. */
  name: string | null
  icon: string
  color: string
  frequency: HabitFrequency
  weeklyTarget: number | null
  startDate: string
  archivedAt: string | null
  sortOrder: number
}

export interface HabitInput {
  name: string
  icon: string
  color: string
  frequency: HabitFrequency
  weeklyTarget: number | null
  startDate: string
}

export interface HabitToday {
  habit: Habit
  done: boolean
  currentStreak: number
  /** Only for weekly habits. */
  weekCount: number | null
}

export interface HabitRate {
  habit: Habit
  done: number
  planned: number
  /** Whole percent, or null when nothing was planned. */
  rate: number | null
}

export interface HabitMonthRow {
  habit: Habit
  doneDates: string[]
  currentStreak: number
  longestStreak: number
  /** Of the whole month, from the start of the habit. */
  done: number
  planned: number
  monthRate: number | null
}

export interface HabitMonth {
  month: string
  habits: HabitMonthRow[]
  weeks: { start: string; end: string; rates: Record<string, number | null> }[]
  overallRate: number | null
}

export interface HabitYear {
  year: number
  days: { date: string; done: number; planned: number }[]
  totalDone: number
  perfectDays: number
  activeDays: number
}

export interface HabitStats {
  habit: Habit
  currentStreak: number
  longestStreak: number
  rate7: number | null
  rate30: number | null
  rate365: number | null
  monthlyRates: { month: string; rate: number | null }[]
  heatmap: { date: string; done: boolean }[]
}
