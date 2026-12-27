export type Horizon = 'DAY' | 'WEEK' | 'MONTH' | 'NONE'
export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE'
export type Priority = 'LOW' | 'MEDIUM' | 'HIGH'
export type CategoryKind = 'TASK' | 'INCOME' | 'EXPENSE'

export const HORIZONS: Horizon[] = ['DAY', 'WEEK', 'MONTH', 'NONE']
export const STATUSES: TaskStatus[] = ['TODO', 'IN_PROGRESS', 'DONE']
export const PRIORITIES: Priority[] = ['LOW', 'MEDIUM', 'HIGH']

export interface Task {
  id: string
  title: string
  notes: string | null
  horizon: Horizon
  /** ISO date; the first day of the week/month for WEEK/MONTH tasks; null for NONE. */
  plannedDate: string | null
  /** `HH:mm:ss`, only for DAY tasks. */
  startTime: string | null
  status: TaskStatus
  priority: Priority | null
  estimatedMinutes: number | null
  categoryId: string | null
  completedAt: string | null
  sortOrder: number
}

export interface TaskInput {
  title: string
  notes: string | null
  horizon: Horizon
  plannedDate: string | null
  startTime: string | null
  status: TaskStatus
  priority: Priority | null
  estimatedMinutes: number | null
  categoryId: string | null
}

/** A task with only a title and a day. */
export const plainTask = (
  title: string,
  horizon: Horizon,
  plannedDate: string | null,
): TaskInput => ({
  title,
  notes: null,
  horizon,
  plannedDate,
  startTime: null,
  status: 'TODO',
  priority: null,
  estimatedMinutes: null,
  categoryId: null,
})

export type TaskPatch = Partial<TaskInput>

export interface Category {
  id: string
  kind: CategoryKind
  systemKey: string | null
  name: string | null
  color: string
  event: boolean
  sortOrder: number
  /** Records that lose this category when it is deleted (BR-CAT-1). */
  usageCount: number
}

export interface CategoryInput {
  kind: CategoryKind
  name: string
  color: string
  event: boolean
}
