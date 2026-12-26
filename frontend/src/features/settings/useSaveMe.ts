import { useMutation, useQueryClient } from '@tanstack/react-query'
import { meApi } from '@/features/auth/api'
import { ME_KEY } from '@/features/auth/useMe'

/** Saves some of the settings at once, for switches without a save button. */
export function useSaveMe() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: meApi.update,
    onSuccess: (updated) => queryClient.setQueryData(ME_KEY, updated),
  })
}
