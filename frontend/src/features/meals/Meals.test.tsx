import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { meApi } from '@/features/auth/api'
import { renderWithProviders, sampleMe } from '@/test/renderApp'
import MealsPage from './MealsPage'
import { mealsApi } from './api'
import type { Macros, Meal, MealWeek } from './api'

const macros = (calories: number | null): Macros => ({
  calories,
  protein: null,
  carbs: null,
  fat: null,
  fiber: null,
})
const banana: Meal = {
  id: 'm1',
  date: '2026-03-02',
  mealType: 'SNACK',
  recipeId: null,
  name: 'Banana',
  servings: 2,
  eaten: false,
  eatenAt: null,
  macros: macros(100),
  total: macros(200),
}
const week: MealWeek = {
  weekStart: '2026-03-02',
  days: ['02', '03', '04', '05', '06', '07', '08'].map((day, i) => ({
    date: `2026-03-${day}`,
    entries: i === 0 ? [banana] : [],
    planned: macros(i === 0 ? 200 : 0),
    eaten: macros(0),
  })),
  targets: macros(1700),
}
const show = (tab?: 'shopping') =>
  renderWithProviders(<MealsPage tab={tab} />, { route: '/meals?week=2026-03-04' })

beforeEach(() => {
  localStorage.clear()
  vi.spyOn(meApi, 'get').mockResolvedValue(sampleMe)
  vi.spyOn(mealsApi, 'week').mockResolvedValue(week)
  vi.spyOn(mealsApi, 'recipes').mockResolvedValue([])
  vi.spyOn(mealsApi, 'saveMeal').mockResolvedValue(undefined)
})
afterEach(() => vi.restoreAllMocks())

describe('MealsPage', () => {
  it('shows the sums against the target and marks a meal as eaten', async () => {
    show()
    expect(await screen.findByText('200 of 1,700 kcal')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('checkbox', { name: 'Eaten: Banana' }))

    expect(mealsApi.saveMeal).toHaveBeenCalledWith('m1', {
      date: '2026-03-02',
      mealType: 'SNACK',
      recipeId: null,
      text: 'Banana',
      servings: 2,
      eaten: true,
      macros: macros(100),
    })
  })

  it('adds a meal without a recipe', async () => {
    show()
    await userEvent.click(
      await screen.findByRole('button', { name: 'Add a meal on Wednesday, 4 Mar' }),
    )
    const form = within(screen.getByRole('dialog'))
    await userEvent.type(form.getByLabelText('What is it?'), 'Eggs')
    await userEvent.type(form.getByLabelText('Calories, kcal'), '150')
    await userEvent.click(form.getByRole('button', { name: 'Save meal' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(mealsApi.saveMeal).toHaveBeenCalledWith(undefined, {
      date: '2026-03-04',
      mealType: 'BREAKFAST',
      recipeId: null,
      text: 'Eggs',
      servings: 1,
      eaten: false,
      macros: macros(150),
    })
  })

  it('remembers what is bought', async () => {
    vi.spyOn(mealsApi, 'shoppingList').mockResolvedValue([{ text: 'Onion', count: 2 }])
    const { unmount } = show('shopping')
    await userEvent.click(await screen.findByRole('checkbox', { name: 'Onion (× 2)' }))
    unmount()

    show('shopping')
    expect(await screen.findByRole('checkbox', { name: 'Onion (× 2)' })).toBeChecked()
  })
})
