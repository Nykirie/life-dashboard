import { apiRequest } from '@/lib/apiClient'

export interface GoalStep {
  id: string
  groupTitle: string | null
  text: string
  done: boolean
}
export type GoalStepInput = Omit<GoalStep, 'id'>

export interface Goal {
  id: string
  title: string
  description: string | null
  tags: string[]
  targetDate: string | null
  /** null while the goal is active. */
  completedAt: string | null
  imageFileId: string | null
  steps: GoalStep[]
}

export type GoalInput = Omit<Goal, 'id' | 'completedAt' | 'steps'>

const body = (value: unknown) => JSON.stringify(value)

export const goalsApi = {
  list: () => apiRequest<Goal[]>('/goals'),
  create: (input: GoalInput) => apiRequest<Goal>('/goals', { method: 'POST', body: body(input) }),
  save: (id: string, input: GoalInput) =>
    apiRequest<Goal>(`/goals/${id}`, { method: 'PUT', body: body(input) }),
  setCompleted: (id: string, completed: boolean) =>
    apiRequest<Goal>(`/goals/${id}/${completed ? 'complete' : 'reopen'}`, { method: 'POST' }),
  remove: (id: string) => apiRequest<void>(`/goals/${id}`, { method: 'DELETE' }),
  createStep: (goalId: string, input: GoalStepInput) =>
    apiRequest<GoalStep>(`/goals/${goalId}/steps`, { method: 'POST', body: body(input) }),
  saveStep: (id: string, input: GoalStepInput) =>
    apiRequest<GoalStep>(`/goals/steps/${id}`, { method: 'PUT', body: body(input) }),
  removeStep: (id: string) => apiRequest<void>(`/goals/steps/${id}`, { method: 'DELETE' }),
}
