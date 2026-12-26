import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import '@/i18n'
import { Heatmap } from './Heatmap'

const days = [
  { date: '2026-12-09', level: 4 as const, detail: '5 of 5 done' },
  { date: '2026-12-10', level: null, detail: '—' },
]
const cell = (container: HTMLElement, date: string) =>
  container.querySelector<HTMLElement>(`[data-date="${date}"]`)!

describe('Heatmap', () => {
  it('starts on the right weekday for the chosen first day of the week', () => {
    // 9 December 2026 is a Wednesday.
    const monday = render(<Heatmap days={days} weekStart="MONDAY" summary="s" />)
    expect(cell(monday.container, '2026-12-09').style.gridRowStart).toBe('3')
    const sunday = render(<Heatmap days={days} weekStart="SUNDAY" summary="s" />)
    expect(cell(sunday.container, '2026-12-09').style.gridRowStart).toBe('4')
  })

  it('describes the chart and spells out the day you point at', async () => {
    const { container } = render(<Heatmap days={days} weekStart="MONDAY" summary="1 active day" />)
    expect(screen.getByRole('img', { name: '1 active day' })).toBeInTheDocument()

    await userEvent.hover(cell(container, '2026-12-09'))

    expect(screen.getByText('9 December 2026: 5 of 5 done')).toBeInTheDocument()
  })
})
