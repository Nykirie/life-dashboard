import { useQueryClient } from '@tanstack/react-query'
import type { FetchQueryOptions, QueryKey } from '@tanstack/react-query'
import { useEffect } from 'react'

interface Loadable {
  queryKey: QueryKey
  queryFn: () => Promise<unknown>
}

/** Loads the periods beside the open one, so that moving to them does not blink. */
export function usePrefetch(...queries: Loadable[]) {
  const queryClient = useQueryClient()
  const keys = JSON.stringify(queries.map((q) => q.queryKey))
  useEffect(() => {
    for (const query of queries) void queryClient.prefetchQuery(query as FetchQueryOptions)
    // The keys say everything about the queries.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryClient, keys])
}
