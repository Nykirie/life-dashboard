import { apiRequest } from '@/lib/apiClient'

export interface Thought {
  date: string
  text: string
}

export interface ThoughtPage {
  content: Thought[]
  page: number
  size: number
  totalElements: number
}

export const thoughtsApi = {
  search: (q: string, page: number) =>
    apiRequest<ThoughtPage>(`/thoughts?${new URLSearchParams({ q, page: String(page) })}`),
  /** A blank text removes the thought of that day. */
  save: (date: string, text: string) =>
    apiRequest<Thought | undefined>(`/thoughts/${date}`, {
      method: 'PUT',
      body: JSON.stringify({ text }),
    }),
  remove: (date: string) => apiRequest<void>(`/thoughts/${date}`, { method: 'DELETE' }),
}
