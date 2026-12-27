import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { categoriesApi } from '@/features/tasks/api'
import type { Category } from '@/features/tasks/types'
import { renderWithProviders } from '@/test/renderApp'
import { CategoriesSettings } from './CategoriesSettings'

afterEach(() => vi.restoreAllMocks())

const category = (overrides: Partial<Category>): Category => ({
  id: crypto.randomUUID(),
  kind: 'TASK',
  systemKey: null,
  name: 'Reading',
  color: '#112233',
  event: false,
  sortOrder: 0,
  usageCount: 0,
  ...overrides,
})

const travel = category({
  id: 'travel',
  systemKey: 'TRAVEL',
  name: null,
  event: true,
  usageCount: 3,
})
const reading = category({ id: 'reading', sortOrder: 1 })

describe('CategoriesSettings', () => {
  it('shows system categories translated and own categories by name', async () => {
    vi.spyOn(categoriesApi, 'list').mockResolvedValue([travel, reading])
    renderWithProviders(<CategoriesSettings />)

    expect(await screen.findByText('Travel')).toBeInTheDocument()
    expect(screen.getByText('Reading')).toBeInTheDocument()
    expect(screen.getByText('Event')).toBeInTheDocument()
  })

  it('shows how many tasks lose the category before deleting it', async () => {
    vi.spyOn(categoriesApi, 'list').mockResolvedValue([travel, reading])
    const remove = vi.spyOn(categoriesApi, 'remove').mockResolvedValue()
    renderWithProviders(<CategoriesSettings />)

    await userEvent.click(await screen.findByRole('button', { name: 'Delete Travel' }))
    const dialog = screen.getByRole('alertdialog')
    expect(dialog).toHaveTextContent('3 tasks will be left without a category')
    expect(remove).not.toHaveBeenCalled()

    await userEvent.click(within(dialog).getByRole('button', { name: 'Delete' }))
    expect(remove).toHaveBeenCalledWith('travel')
  })

  it('adds a category', async () => {
    vi.spyOn(categoriesApi, 'list').mockResolvedValue([])
    const create = vi.spyOn(categoriesApi, 'create').mockResolvedValue(reading)
    renderWithProviders(<CategoriesSettings />)

    await userEvent.type(await screen.findByLabelText('Name'), 'Gaming')
    await userEvent.click(screen.getByRole('button', { name: 'Add category' }))

    expect(create).toHaveBeenCalledWith({
      kind: 'TASK',
      name: 'Gaming',
      color: '#4f5d3c',
      event: false,
    })
  })

  it('shows the translated error when the name is taken', async () => {
    const { ApiError } = await import('@/lib/apiClient')
    vi.spyOn(categoriesApi, 'list').mockResolvedValue([])
    vi.spyOn(categoriesApi, 'create').mockRejectedValue(new ApiError(409, 'category.name.taken'))
    renderWithProviders(<CategoriesSettings />)

    await userEvent.type(await screen.findByLabelText('Name'), 'Travel')
    await userEvent.click(screen.getByRole('button', { name: 'Add category' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'A category with this name already exists',
    )
  })

  it('saves the new order when moving a category up', async () => {
    vi.spyOn(categoriesApi, 'list').mockResolvedValue([travel, reading])
    const reorder = vi.spyOn(categoriesApi, 'reorder').mockResolvedValue()
    renderWithProviders(<CategoriesSettings />)

    await userEvent.click(await screen.findByRole('button', { name: 'Move Reading up' }))

    expect(reorder).toHaveBeenCalledWith('TASK', ['reading', 'travel'])
  })

  it('renames a category', async () => {
    vi.spyOn(categoriesApi, 'list').mockResolvedValue([reading])
    const update = vi.spyOn(categoriesApi, 'update').mockResolvedValue(reading)
    renderWithProviders(<CategoriesSettings />)

    await userEvent.click(await screen.findByRole('button', { name: 'Edit Reading' }))
    const name = within(screen.getByRole('listitem')).getByLabelText('Name')
    await userEvent.clear(name)
    await userEvent.type(name, 'Books')
    await userEvent.click(screen.getByRole('button', { name: 'Save category' }))

    expect(update).toHaveBeenCalledWith('reading', {
      name: 'Books',
      color: '#112233',
      event: false,
    })
  })
})
