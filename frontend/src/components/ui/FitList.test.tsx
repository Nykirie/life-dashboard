import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { FitList } from './FitList'

const ROW = 30

/** jsdom has no layout: the box is 100px high and every item 30px. */
function mockLayout(items: number) {
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(items * ROW)
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
    this: HTMLElement,
  ) {
    const index = Number(this.dataset.index ?? -1)
    return index < 0 ? new DOMRect(0, 0, 100, 100) : new DOMRect(0, index * ROW, 100, ROW)
  })
}

function renderItems(count: number) {
  mockLayout(count)
  render(
    <FitList more={(hidden) => <p>{hidden} more</p>}>
      {Array.from({ length: count }, (_, i) => (
        <p key={i} data-fit data-index={i}>
          Item {i}
        </p>
      ))}
    </FitList>,
  )
}

afterEach(() => vi.restoreAllMocks())

describe('FitList', () => {
  it('hides what does not fit and says how many', () => {
    renderItems(5)
    expect(screen.getByText('Item 1')).toBeVisible()
    expect(screen.getByText('Item 2')).not.toBeVisible()
    expect(screen.getByText('3 more')).toBeVisible()
  })

  it('shows everything when there is room', () => {
    renderItems(3)
    expect(screen.getByText('Item 2')).toBeVisible()
    expect(screen.queryByText(/more/)).not.toBeInTheDocument()
  })
})
