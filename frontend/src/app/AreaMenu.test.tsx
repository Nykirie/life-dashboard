import { screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { renderWithProviders } from '@/test/renderApp'
import { AreaMenu } from './AreaMenu'
import { visibleGroups } from './navigation'

it('marks only the open page and keeps the chosen week on the way to the shopping list', () => {
  renderWithProviders(<AreaMenu group={visibleGroups(['meals'])[0]} />, {
    route: '/meals/recipes?week=2026-03-02',
  })

  expect(screen.getByRole('link', { name: 'Recipes' })).toHaveAttribute('aria-current', 'page')
  expect(screen.getByRole('link', { name: 'Meal planner' })).not.toHaveAttribute('aria-current')
  expect(screen.getByRole('link', { name: 'Shopping list' })).toHaveAttribute(
    'href',
    '/meals/shopping?week=2026-03-02',
  )
})
