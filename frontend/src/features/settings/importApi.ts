import { apiRequest } from '@/lib/apiClient'

export interface ImportResult {
  goals: number
  workoutPlans: number
  trainingSlots: number
  trainingNames: number
  exercises: number
  stretches: number
  recipes: number
  nutritionTargets: boolean
  /** Records that were already there. */
  skipped: number
}

export const importApi = {
  run: (data: unknown) =>
    apiRequest<ImportResult>('/import', { method: 'POST', body: JSON.stringify(data) }),
}
