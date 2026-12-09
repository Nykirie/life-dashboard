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
  enabledModules: string[]
}

export type UpdateMe = Partial<
  Pick<Me, 'displayName' | 'locale' | 'timeZone' | 'weekStart' | 'currency'>
>

export const authApi = {
  config: () => apiRequest<{ registrationEnabled: boolean }>('/auth/config'),
  login: (email: string, password: string) =>
    apiRequest<void>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  register: (email: string, displayName: string, password: string) =>
    apiRequest<void>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, displayName, password }),
    }),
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
