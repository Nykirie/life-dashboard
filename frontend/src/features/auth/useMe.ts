import { useQuery } from '@tanstack/react-query'
import { meApi } from './api'

export const ME_KEY = ['me'] as const

const RETRY_MS = 5_000

export function useMe() {
  return useQuery({
    queryKey: ME_KEY,
    queryFn: meApi.get,
    staleTime: 60_000,
    // The server may still be starting, so the app opens by itself when it answers.
    refetchInterval: ({ state }) =>
      state.status === 'error' && state.data === undefined ? RETRY_MS : false,
  })
}
