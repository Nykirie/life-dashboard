import { apiRequest } from '@/lib/apiClient'

export type ChallengeStatus = 'UPCOMING' | 'ACTIVE' | 'COMPLETED' | 'FAILED'

export interface ChallengeRule {
  id: string
  text: string
  /** The starter habit that is ticked together with this rule. */
  habitKey: string | null
  /** Set for a rule that was added later: it does not count before this day. */
  countsFrom: string | null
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
  /** A rule with an id stays with its days, one without is new. */
  rules: { id?: string; text: string; habitKey: string | null }[]
}

const post = <T>(path: string, value?: unknown) =>
  apiRequest<T>(path, {
    method: 'POST',
    body: value === undefined ? undefined : JSON.stringify(value),
  })

export const challengesApi = {
  list: () => apiRequest<Challenge[]>('/challenges'),
  create: (input: ChallengeInput) => post<Challenge>('/challenges', input),
  save: (id: string, input: ChallengeInput) =>
    apiRequest<Challenge>(`/challenges/${id}`, { method: 'PUT', body: JSON.stringify(input) }),
  restart: (id: string) => post<Challenge>(`/challenges/${id}/restart`),
  remove: (id: string) => apiRequest<void>(`/challenges/${id}`, { method: 'DELETE' }),
  setKept: (id: string, ruleId: string, date: string, kept: boolean) =>
    apiRequest<void>(`/challenges/${id}/rules/${ruleId}/checks/${date}`, {
      method: kept ? 'PUT' : 'DELETE',
    }),
}
