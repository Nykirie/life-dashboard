import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from '@/test/renderApp'
import ThoughtsPage from './ThoughtsPage'
import { thoughtsApi } from './api'

const page = (texts: string[], totalElements = texts.length) => ({
  content: texts.map((text, i) => ({ date: `2026-12-0${9 - i}`, text })),
  page: 0,
  size: 20,
  totalElements,
})

afterEach(() => vi.restoreAllMocks())

describe('ThoughtsPage', () => {
  it('searches and pages through the thoughts', async () => {
    const search = vi.spyOn(thoughtsApi, 'search').mockResolvedValue(page(['Sun'], 25))
    renderWithProviders(<ThoughtsPage />)

    await userEvent.click(await screen.findByRole('button', { name: 'Older' }))
    await waitFor(() => expect(search).toHaveBeenCalledWith('', 1))
    await userEvent.type(screen.getByRole('searchbox'), 'walk')
    await waitFor(() => expect(search).toHaveBeenCalledWith('walk', 0))
  })

  it('edits a thought in place', async () => {
    vi.spyOn(thoughtsApi, 'search').mockResolvedValue(page(['Sun']))
    const save = vi.spyOn(thoughtsApi, 'save').mockResolvedValue(undefined)
    renderWithProviders(<ThoughtsPage />)

    await userEvent.click(
      await screen.findByRole('button', { name: 'Edit the thought of 9 December 2026' }),
    )
    await userEvent.type(screen.getByRole('textbox', { name: 'Thought' }), '!')
    await userEvent.click(screen.getByRole('button', { name: 'Save thought' }))

    expect(save).toHaveBeenCalledWith('2026-12-09', 'Sun!')
  })

  it('shows one thought to remember and offers another', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0)
    vi.spyOn(thoughtsApi, 'search').mockResolvedValue(page(['Sun', 'Rain']))
    renderWithProviders(<ThoughtsPage />)

    const card = await screen.findByRole('region', { name: 'A thought to remember' })
    expect(card).toHaveTextContent('Sun')
    await userEvent.click(within(card).getByRole('button', { name: 'Another one' }))
    expect(card).toHaveTextContent('Rain')
    expect(screen.getByRole('heading', { name: /December/ })).toBeVisible()
  })

  it('deletes after confirmation', async () => {
    vi.spyOn(thoughtsApi, 'search').mockResolvedValue(page(['Sun']))
    const remove = vi.spyOn(thoughtsApi, 'remove').mockResolvedValue(undefined)
    renderWithProviders(<ThoughtsPage />)

    await userEvent.click(
      await screen.findByRole('button', { name: 'Delete the thought of 9 December 2026' }),
    )
    expect(remove).not.toHaveBeenCalled()
    await userEvent.click(
      within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Delete' }),
    )
    expect(remove).toHaveBeenCalledWith('2026-12-09')
  })
})
