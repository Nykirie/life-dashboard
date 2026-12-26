import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { storeImage } from '@/features/files/api'
import type { PickedImage } from '@/features/files/api'
import { visionApi } from './api'
import type { Vision, VisionItem, VisionItemInput } from './api'

export const VISION_KEY = ['vision'] as const

export const useVision = () => useQuery({ queryKey: VISION_KEY, queryFn: visionApi.get })

export function useVisionMutations() {
  const queryClient = useQueryClient()
  const refresh = () => queryClient.invalidateQueries({ queryKey: VISION_KEY })
  const setDone = (id: string, done: boolean) =>
    queryClient.setQueryData<Vision>(
      VISION_KEY,
      (data) =>
        data && {
          ...data,
          sections: data.sections.map((s) => ({
            ...s,
            items: s.items.map((i) => (i.id === id ? { ...i, done } : i)),
          })),
        },
    )

  return {
    setBoardImage: useMutation({
      mutationFn: async (image: PickedImage) => visionApi.setBoardImage(await storeImage(image)),
      onSuccess: refresh,
    }),
    saveSection: useMutation({
      /** Creates the section when there is no id. */
      mutationFn: async (v: { id?: string; title: string; image: PickedImage }) => {
        const input = { title: v.title, imageFileId: await storeImage(v.image) }
        return v.id ? visionApi.saveSection(v.id, input) : visionApi.createSection(input)
      },
      onSuccess: refresh,
    }),
    removeSection: useMutation({ mutationFn: visionApi.removeSection, onSuccess: refresh }),
    reorderSections: useMutation({ mutationFn: visionApi.reorderSections, onSuccess: refresh }),
    createItem: useMutation({
      mutationFn: ({ sectionId, input }: { sectionId: string; input: VisionItemInput }) =>
        visionApi.createItem(sectionId, input),
      onSuccess: refresh,
    }),
    saveItem: useMutation({
      mutationFn: ({ id, input }: { id: string; input: VisionItemInput }) =>
        visionApi.saveItem(id, input),
      onSuccess: refresh,
    }),
    /** The check shows at once and goes back if saving fails. */
    toggleItem: useMutation({
      mutationFn: ({ id, ...input }: VisionItem) =>
        visionApi.saveItem(id, { ...input, done: !input.done }),
      onMutate: async (item) => {
        await queryClient.cancelQueries({ queryKey: VISION_KEY })
        setDone(item.id, !item.done)
      },
      onError: (_error, item) => setDone(item.id, item.done),
      onSettled: refresh,
    }),
    removeItem: useMutation({ mutationFn: visionApi.removeItem, onSuccess: refresh }),
  }
}
