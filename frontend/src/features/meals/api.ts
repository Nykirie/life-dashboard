import { apiRequest } from '@/lib/apiClient'

export const MACROS = ['calories', 'protein', 'carbs', 'fat', 'fiber'] as const
/** null when a value is not known. */
export type Macros = Record<(typeof MACROS)[number], number | null>

export const DIFFICULTIES = ['EASY', 'MEDIUM', 'HARD'] as const
export const MEAL_TYPES = ['BREAKFAST', 'LUNCH', 'LATE_LUNCH', 'DINNER', 'SNACK'] as const
export type MealType = (typeof MEAL_TYPES)[number]

export interface RecipeInput {
  name: string
  url: string | null
  cookingMinutes: number | null
  difficulty: (typeof DIFFICULTIES)[number] | null
  /** For one serving. */
  macros: Macros
  /** One a line. */
  ingredients: string | null
  instructions: string | null
  imageFileId: string | null
}

export interface Recipe extends RecipeInput {
  id: string
}

export interface MealInput {
  date: string
  mealType: MealType
  recipeId: string | null
  /** What it is, when it is not a recipe. */
  text: string | null
  servings: number
  eaten: boolean
  macros: Macros | null
}

export interface Meal {
  id: string
  date: string
  mealType: MealType
  recipeId: string | null
  name: string
  servings: number
  eaten: boolean
  /** When it was ticked, null while it is not eaten. */
  eatenAt: string | null
  macros: Macros
  /** For all the servings. */
  total: Macros
}

export interface MealWeek {
  weekStart: string
  days: { date: string; entries: Meal[]; planned: Macros; eaten: Macros }[]
  targets: Macros | null
}

export interface ShoppingItem {
  text: string
  /** How many times the week needs it. */
  count: number
}

/** What to save so that a meal is ticked or not. */
export const withEaten = (meal: Meal, eaten: boolean): MealInput => ({
  date: meal.date,
  mealType: meal.mealType,
  servings: meal.servings,
  eaten,
  ...(meal.recipeId
    ? { recipeId: meal.recipeId, text: null, macros: null }
    : { recipeId: null, text: meal.name, macros: meal.macros }),
})

const send = <T>(path: string, method: string, value?: unknown) =>
  apiRequest<T>(path, { method, body: value === undefined ? undefined : JSON.stringify(value) })
const of = (weekStart: string) => `?${new URLSearchParams({ weekStart })}`

export const mealsApi = {
  week: (weekStart: string) => apiRequest<MealWeek>(`/meal-plan${of(weekStart)}`),
  shoppingList: (weekStart: string) =>
    apiRequest<ShoppingItem[]>(`/meal-plan/shopping-list${of(weekStart)}`),
  copyPreviousWeek: (weekStart: string) =>
    send<void>(`/meal-plan/copy-previous-week${of(weekStart)}`, 'POST'),
  clearWeek: (weekStart: string) => send<void>(`/meal-plan${of(weekStart)}`, 'DELETE'),
  saveMeal: (id: string | undefined, input: MealInput) =>
    id
      ? send<void>(`/meal-plan/entries/${id}`, 'PUT', input)
      : send<void>('/meal-plan/entries', 'POST', input),
  removeMeal: (id: string) => send<void>(`/meal-plan/entries/${id}`, 'DELETE'),
  saveTargets: (targets: Macros) => send<void>('/nutrition-targets', 'PUT', targets),
  recipes: () => apiRequest<Recipe[]>('/recipes'),
  saveRecipe: (id: string | undefined, input: RecipeInput) =>
    id ? send<Recipe>(`/recipes/${id}`, 'PUT', input) : send<Recipe>('/recipes', 'POST', input),
  removeRecipe: (id: string) => send<void>(`/recipes/${id}`, 'DELETE'),
}
