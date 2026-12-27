import { ApiError, apiRequest } from '@/lib/apiClient'

export type WeekStart = 'MONDAY' | 'SUNDAY'

export interface Me {
  id: string
  email: string
  displayName: string
  locale: 'en' | 'bg'
  timeZone: string
  weekStart: WeekStart
  currency: string
  /** The optional pages; `enabledModules` leaves out the ones that are off. */
  showChallenges: boolean
  showVisionBoard: boolean
  /** When off, habits and ratings are filled in only on the home screen, for today. */
  editPastDays: boolean
  /** For the BMI; null until it is entered. */
  heightCm: number | null
  enabledModules: string[]
}

export type UpdateMe = Partial<
  Pick<
    Me,
    | 'displayName'
    | 'locale'
    | 'timeZone'
    | 'weekStart'
    | 'currency'
    | 'showChallenges'
    | 'showVisionBoard'
    | 'editPastDays'
    | 'heightCm'
  >
>

export const authApi = {
  login: (email: string, password: string) =>
    apiRequest<void>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  logout: () => apiRequest<void>('/auth/logout', { method: 'POST' }),
}

export const meApi = {
  /** Resolves to null when there is no session instead of throwing. */
  get: async (): Promise<Me | null> => {
    try {
      return await apiRequest<Me>('/me')
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) return null
      throw error
    }
  },
  update: (changes: UpdateMe) =>
    apiRequest<Me>('/me', { method: 'PATCH', body: JSON.stringify(changes) }),
  changePassword: (currentPassword: string, newPassword: string) =>
    apiRequest<void>('/me/password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    }),
}
