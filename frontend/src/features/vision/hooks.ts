import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { storeImage } from '@/features/files/api'
import type { PickedImage } from '@/features/files/api'
import { visionApi } from './api'

const VISION_KEY = ['vision'] as const

export const useVision = (enabled = true) =>
  useQuery({ queryKey: VISION_KEY, queryFn: visionApi.get, enabled })

export function useSetBoardImage() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (image: PickedImage) => visionApi.setBoardImage(await storeImage(image)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: VISION_KEY }),
  })
}
