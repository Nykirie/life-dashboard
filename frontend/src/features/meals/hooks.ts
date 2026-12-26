import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { storeImage } from '@/features/files/api'
import type { PickedImage } from '@/features/files/api'
import { mealsApi } from './api'
import type { Macros, MealInput, RecipeInput } from './api'

const MEALS_KEY = ['meals'] as const

/** The week that the day is in. */
export const mealWeek = (date: string) => ({
  queryKey: [...MEALS_KEY, 'week', date],
  queryFn: () => mealsApi.week(date),
})
export const useMealWeek = (date: string) =>
  useQuery({
    ...mealWeek(date),
    // Another day of the same week is already here.
    placeholderData: (previous) =>
      previous?.days.some((d) => d.date === date) ? previous : undefined,
  })

export const useShoppingList = (weekStart: string) =>
  useQuery({
    queryKey: [...MEALS_KEY, 'shopping', weekStart],
    queryFn: () => mealsApi.shoppingList(weekStart),
  })

export const useRecipes = () =>
  useQuery({ queryKey: [...MEALS_KEY, 'recipes'], queryFn: mealsApi.recipes })

export interface RecipeForm extends Omit<RecipeInput, 'imageFileId'> {
  image: PickedImage
}

/** Everything about food is connected, so every change reloads all of it. */
export function useMealMutations() {
  const queryClient = useQueryClient()
  const onSuccess = () => queryClient.invalidateQueries({ queryKey: MEALS_KEY })
  return {
    saveMeal: useMutation({
      mutationFn: ({ id, input }: { id?: string; input: MealInput }) =>
        mealsApi.saveMeal(id, input),
      onSuccess,
    }),
    removeMeal: useMutation({ mutationFn: mealsApi.removeMeal, onSuccess }),
    copyPreviousWeek: useMutation({ mutationFn: mealsApi.copyPreviousWeek, onSuccess }),
    clearWeek: useMutation({ mutationFn: mealsApi.clearWeek, onSuccess }),
    saveTargets: useMutation({
      mutationFn: (targets: Macros) => mealsApi.saveTargets(targets),
      onSuccess,
    }),
    saveRecipe: useMutation({
      mutationFn: async ({ id, form }: { id?: string; form: RecipeForm }) => {
        const { image, ...fields } = form
        return mealsApi.saveRecipe(id, { ...fields, imageFileId: await storeImage(image) })
      },
      onSuccess,
    }),
    removeRecipe: useMutation({ mutationFn: mealsApi.removeRecipe, onSuccess }),
  }
}
