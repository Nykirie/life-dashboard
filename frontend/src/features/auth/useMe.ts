import { useQuery } from '@tanstack/react-query'
import { meApi } from './api'

export const ME_KEY = ['me'] as const

export function useMe() {
  return useQuery({ queryKey: ME_KEY, queryFn: meApi.get, staleTime: 60_000 })
}
