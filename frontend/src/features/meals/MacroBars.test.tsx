import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderWithProviders } from '@/test/renderApp'
import { MacroBars } from './MacroBars'

const eaten = { calories: 980, protein: 78, carbs: 84, fat: 31, fiber: 12 }
const targets = { calories: 1700, protein: 120, carbs: 150, fat: 60, fiber: 30 }

describe('MacroBars', () => {
  it('says how many calories are left', () => {
    renderWithProviders(<MacroBars eaten={eaten} targets={targets} />)

    expect(screen.getByRole('img', { name: 'Calories: 980 of 1,700 kcal' })).toHaveTextContent(
      '720kcal left',
    )
    expect(screen.getByText('78 of 120 g')).toBeInTheDocument()
  })

  it('says how much is over the target', () => {
    renderWithProviders(<MacroBars eaten={{ ...eaten, calories: 1900 }} targets={targets} />)

    expect(screen.getByRole('img')).toHaveTextContent('200kcal over')
  })

  it('shows only what was eaten when there are no targets', () => {
    renderWithProviders(<MacroBars eaten={eaten} targets={null} />)

    expect(screen.getByRole('img')).toHaveTextContent('980kcal')
    expect(screen.getByText('78 g')).toBeInTheDocument()
  })
})
