import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { meApi } from '@/features/auth/api'
import { habitsApi } from '@/features/habits/api'
import { categoriesApi, tasksApi } from '@/features/tasks/api'
import { ApiError } from '@/lib/apiClient'
import { habit, task } from '@/test/habitData'
import { renderWithProviders, sampleMe } from '@/test/renderApp'
import VisionBoardPage from './VisionBoardPage'
import VisionPage from './VisionPage'
import { visionApi } from './api'
import type { Vision } from './api'

const stretch = { id: 'i-1', groupTitle: 'Be flexible', text: 'Stretch', done: false }
const vision: Vision = {
  boardImageFileId: null,
  sections: [
    { id: 's-fit', title: 'Be fit', imageFileId: null, items: [stretch] },
    { id: 's-cook', title: 'Learn to cook', imageFileId: null, items: [] },
  ],
}

beforeEach(() => {
  vi.spyOn(meApi, 'get').mockResolvedValue(sampleMe)
  vi.spyOn(categoriesApi, 'list').mockResolvedValue([])
  vi.spyOn(visionApi, 'get').mockResolvedValue(vision)
})
afterEach(() => vi.restoreAllMocks())

describe('VisionBoardPage', () => {
  it('shows the picture', async () => {
    vi.spyOn(visionApi, 'get').mockResolvedValue({ boardImageFileId: 'board', sections: [] })
    renderWithProviders(<VisionBoardPage />)
    expect(await screen.findByRole('img', { name: 'Vision board' })).toHaveAttribute(
      'src',
      '/api/v1/files/board',
    )
  })
})

describe('VisionPage', () => {
  it('checks an item at once and undoes it when saving fails', async () => {
    let fail: (error: Error) => void = () => {}
    const save = vi
      .spyOn(visionApi, 'saveItem')
      .mockReturnValue(new Promise((_, reject) => (fail = reject)))
    renderWithProviders(<VisionPage />)

    await userEvent.click(await screen.findByRole('checkbox', { name: 'Stretch' }))
    expect(screen.getByRole('checkbox', { name: 'Stretch' })).toBeChecked()
    expect(save).toHaveBeenCalledWith('i-1', {
      groupTitle: 'Be flexible',
      text: 'Stretch',
      done: true,
    })

    fail(new ApiError(404, 'resource.notFound'))
    expect(await screen.findByRole('alert')).toHaveTextContent('no longer exists')
    expect(screen.getByRole('checkbox', { name: 'Stretch' })).not.toBeChecked()
  })

  it('adds an item to a group', async () => {
    const create = vi.spyOn(visionApi, 'createItem').mockResolvedValue(stretch)
    renderWithProviders(<VisionPage />)

    await userEvent.click(await screen.findByRole('button', { name: 'Add item to “Be flexible”' }))
    await userEvent.type(screen.getByLabelText('Text'), 'Yoga{Enter}')

    expect(create).toHaveBeenCalledWith('s-fit', {
      text: 'Yoga',
      groupTitle: 'Be flexible',
      done: false,
    })
  })

  it('moves a section and sends the whole order', async () => {
    const reorder = vi.spyOn(visionApi, 'reorderSections').mockResolvedValue(undefined)
    renderWithProviders(<VisionPage />)

    await userEvent.click(await screen.findByRole('button', { name: 'Move “Be fit” down' }))

    expect(reorder.mock.calls[0][0]).toEqual(['s-cook', 's-fit'])
    expect(screen.getByRole('button', { name: 'Move “Learn to cook” down' })).toBeDisabled()
  })

  it('opens a prefilled task and habit form, and saves only when asked', async () => {
    const createTask = vi.spyOn(tasksApi, 'create').mockResolvedValue(task())
    const createHabit = vi.spyOn(habitsApi, 'create').mockResolvedValue(habit())
    const saveItem = vi.spyOn(visionApi, 'saveItem')
    renderWithProviders(<VisionPage />)

    await userEvent.click(await screen.findByRole('button', { name: 'Make “Stretch” a task' }))
    expect(createTask).not.toHaveBeenCalled()
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(createTask).toHaveBeenCalledWith(expect.objectContaining({ title: 'Stretch' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())

    await userEvent.click(screen.getByRole('button', { name: 'Make “Stretch” a habit' }))
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))
    await waitFor(() =>
      expect(createHabit).toHaveBeenCalledWith(expect.objectContaining({ name: 'Stretch' })),
    )
    expect(saveItem).not.toHaveBeenCalled()
  })

  it('deletes a section only after a warning', async () => {
    const remove = vi.spyOn(visionApi, 'removeSection').mockResolvedValue(undefined)
    renderWithProviders(<VisionPage />)

    await userEvent.click(await screen.findByRole('button', { name: 'Delete “Be fit”' }))
    const dialog = within(screen.getByRole('alertdialog'))
    expect(dialog.getByText(/all its items/)).toBeInTheDocument()
    expect(remove).not.toHaveBeenCalled()
    await userEvent.click(dialog.getByRole('button', { name: 'Delete' }))

    expect(remove.mock.calls[0][0]).toBe('s-fit')
  })
})
