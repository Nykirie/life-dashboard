import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { storeImage } from '@/features/files/api'
import type { PickedImage } from '@/features/files/api'
import { goalsApi } from './api'
import type { Goal, GoalInput, GoalStep, GoalStepInput } from './api'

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

export function useStepMutations() {
  const queryClient = useQueryClient()
  const refresh = () => queryClient.invalidateQueries({ queryKey: GOALS_KEY })
  const setDone = (id: string, done: boolean) =>
    queryClient.setQueryData<Goal[]>(GOALS_KEY, (goals) =>
      goals?.map((goal) => ({
        ...goal,
        steps: goal.steps.map((s) => (s.id === id ? { ...s, done } : s)),
      })),
    )
  return {
    save: useMutation({
      /** Creates the step when there is no id. */
      mutationFn: ({ goalId, id, input }: { goalId: string; id?: string; input: GoalStepInput }) =>
        id ? goalsApi.saveStep(id, input) : goalsApi.createStep(goalId, input),
      onSuccess: refresh,
    }),
    /** The check shows at once and goes back if saving fails. */
    toggle: useMutation({
      mutationFn: ({ id, ...input }: GoalStep) =>
        goalsApi.saveStep(id, { ...input, done: !input.done }),
      onMutate: async (step) => {
        await queryClient.cancelQueries({ queryKey: GOALS_KEY })
        setDone(step.id, !step.done)
      },
      onError: (_error, step) => setDone(step.id, step.done),
      onSettled: refresh,
    }),
    remove: useMutation({ mutationFn: goalsApi.removeStep, onSuccess: refresh }),
  }
}
