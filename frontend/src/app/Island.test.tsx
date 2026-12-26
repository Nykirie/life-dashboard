import { act, fireEvent, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { renderWithProviders } from '@/test/renderApp'
import { Island } from './Island'
import { visibleGroups } from './navigation'

const show = () =>
  renderWithProviders(
    <Island
      groups={visibleGroups(['tasks', 'habits', 'finance'])}
      currentId="lifestyle"
      title="Habit tracker"
    />,
  )
const scrollTo = (y: number) =>
  act(() => {
    Object.defineProperty(window, 'scrollY', { value: y, configurable: true })
    fireEvent.scroll(window)
  })

afterEach(() => scrollTo(0))

describe('Island', () => {
  it('leads to the first page of every area and marks the current one', () => {
    show()
    expect(screen.getByRole('link', { name: 'Finances' })).toHaveAttribute('href', '/finance')
    const current = screen.getByRole('link', { name: 'Lifestyle' })
    expect(current).toHaveAttribute('href', '/tasks?view=week')
    expect(current).toHaveAttribute('aria-current', 'true')
  })

  it('shrinks to the current page while scrolling and grows again on a tap', () => {
    show()
    scrollTo(500)
    expect(screen.getByText('Habit tracker')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('link', { name: 'Lifestyle' }))
    expect(screen.queryByText('Habit tracker')).not.toBeInTheDocument()
    expect(screen.getByText('Lifestyle')).toBeInTheDocument()
  })
})
