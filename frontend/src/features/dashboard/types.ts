import type { HabitToday } from '@/features/habits/types'
import type { Task } from '@/features/tasks/types'

export interface Dashboard {
  date: string
  overdue: Task[]
  today: Task[]
  thisWeek: Task[]
  thisMonth: Task[]
  habits: HabitToday[]
  /** Daily habits only. */
  habitProgress: { done: number; total: number }
  thought: string | null
  monthDots: { date: string; categoryColors: string[] }[]
}
