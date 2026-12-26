import { apiRequest } from '@/lib/apiClient'

export type ChallengeStatus = 'UPCOMING' | 'ACTIVE' | 'COMPLETED' | 'FAILED' | 'ABANDONED'

export interface ChallengeRule {
  id: string
  text: string
  /** The starter habit that is ticked together with this rule. */
  habitKey: string | null
  doneDates: string[]
}

export interface Challenge {
  id: string
  name: string
  description: string | null
  startDate: string
  lastDay: string
  durationDays: number
  strict: boolean
  status: ChallengeStatus
  /** 0 before the start. */
  dayNumber: number
  completedDays: number
  rules: ChallengeRule[]
}

export interface ChallengeInput {
  name: string
  description: string | null
  startDate: string
  durationDays: number
  strict: boolean
  rules: { text: string; habitKey: string | null }[]
}

/** Running now or about to start. */
export const isOpen = ({ status }: Challenge) => status === 'ACTIVE' || status === 'UPCOMING'

const post = <T>(path: string, value?: unknown) =>
  apiRequest<T>(path, {
    method: 'POST',
    body: value === undefined ? undefined : JSON.stringify(value),
  })

export const challengesApi = {
  list: () => apiRequest<Challenge[]>('/challenges'),
  create: (input: ChallengeInput) => post<Challenge>('/challenges', input),
  restart: (id: string) => post<Challenge>(`/challenges/${id}/restart`),
  abandon: (id: string) => post<Challenge>(`/challenges/${id}/abandon`),
  remove: (id: string) => apiRequest<void>(`/challenges/${id}`, { method: 'DELETE' }),
  setKept: (id: string, ruleId: string, date: string, kept: boolean) =>
    apiRequest<void>(`/challenges/${id}/rules/${ruleId}/checks/${date}`, {
      method: kept ? 'PUT' : 'DELETE',
    }),
}
