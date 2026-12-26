import { apiRequest } from '@/lib/apiClient'
import type { Dashboard } from './types'

export const dashboardApi = {
  get: (date: string) => apiRequest<Dashboard>(`/dashboard?${new URLSearchParams({ date })}`),
}
