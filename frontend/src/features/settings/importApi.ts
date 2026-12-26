import { apiRequest } from '@/lib/apiClient'

export interface ImportResult {
  goals: number
  visionSections: number
  workoutPlans: number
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
