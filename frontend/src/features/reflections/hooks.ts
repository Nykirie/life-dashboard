import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { reflectionsApi } from './api'
import type { Reflection, ReflectionText } from './api'
import { REFLECTIONS_KEY } from './keys'

const LIST_KEY = [...REFLECTIONS_KEY, 'list']
const monthKey = (month: string) => [...REFLECTIONS_KEY, 'month', month]

export const useReflections = (enabled = true) =>
  useQuery({ queryKey: LIST_KEY, queryFn: reflectionsApi.list, enabled })

/** Always read again on opening: the summary depends on every other module. */
export const reflectionOf = (month: string) => ({
  queryKey: monthKey(month),
  queryFn: () => reflectionsApi.get(month),
  staleTime: 0,
})
export const useReflection = (month: string) => useQuery(reflectionOf(month))

export function useSaveReflection(month: string) {
  const queryClient = useQueryClient()
  return useMutation({
    // Saves run one after another, so an older text never overwrites a newer one.
    scope: { id: `reflection-${month}` },
    mutationFn: (text: ReflectionText) => reflectionsApi.save(month, text),
    onSuccess: (_, text) => {
      queryClient.setQueryData<Reflection>(monthKey(month), (data) => data && { ...data, text })
      return queryClient.invalidateQueries({ queryKey: LIST_KEY })
    },
  })
}
