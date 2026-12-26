import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { storeImage } from '@/features/files/api'
import type { PickedImage } from '@/features/files/api'
import { goalsApi } from './api'
import type { GoalInput } from './api'

export const GOALS_KEY = ['goals'] as const

export const useGoals = () => useQuery({ queryKey: GOALS_KEY, queryFn: goalsApi.list })

export interface GoalForm extends Omit<GoalInput, 'imageFileId'> {
  image: PickedImage
}

export function useGoalMutations() {
  const queryClient = useQueryClient()
  const onSuccess = () => queryClient.invalidateQueries({ queryKey: GOALS_KEY })
  return {
    save: useMutation({
      /** Creates the goal when there is no id. */
      mutationFn: async ({ id, form: { image, ...fields } }: { id?: string; form: GoalForm }) => {
        const input = { ...fields, imageFileId: await storeImage(image) }
        return id ? goalsApi.save(id, input) : goalsApi.create(input)
      },
      onSuccess,
    }),
    setCompleted: useMutation({
      mutationFn: ({ id, completed }: { id: string; completed: boolean }) =>
        goalsApi.setCompleted(id, completed),
      onSuccess,
    }),
    remove: useMutation({ mutationFn: (id: string) => goalsApi.remove(id), onSuccess }),
  }
}
