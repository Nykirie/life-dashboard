import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { meApi } from '@/features/auth/api'
import { filesApi } from '@/features/files/api'
import { visionApi } from '@/features/vision/api'
import { ApiError } from '@/lib/apiClient'
import { renderWithProviders, sampleMe } from '@/test/renderApp'
import GoalsPage from './GoalsPage'
import { goalsApi } from './api'
import type { Goal } from './api'

const goal = (overrides: Partial<Goal>): Goal => ({
  id: 'g-1',
  title: 'Climb',
  description: null,
  tags: [],
  targetDate: null,
  completedAt: null,
  imageFileId: null,
  ...overrides,
})
const goals = [
  goal({ id: 'climb', title: 'Climb', tags: ['Fun'] }),
  goal({ id: 'bridge', title: 'Do a bridge', tags: ['Improvement'] }),
  goal({ id: 'picnic', title: 'Picnic', tags: ['Fun'], completedAt: '2026-05-01' }),
]
const titles = () => screen.queryAllByRole('heading', { level: 3 }).map((h) => h.textContent)

beforeEach(() => {
  vi.spyOn(meApi, 'get').mockResolvedValue(sampleMe)
  vi.spyOn(goalsApi, 'list').mockResolvedValue(goals)
  URL.createObjectURL = () => 'blob:preview'
  URL.revokeObjectURL = () => {}
})
afterEach(() => vi.restoreAllMocks())

describe('GoalsPage', () => {
  it('starts with the active goals and filters by status and tag', async () => {
    renderWithProviders(<GoalsPage />)

    expect(await screen.findByText('1 of 3 goals completed')).toBeInTheDocument()
    expect(titles()).toEqual(['Climb', 'Do a bridge'])

    await userEvent.click(screen.getByRole('button', { name: 'Completed 1' }))
    expect(titles()).toEqual(['Picnic'])

    await userEvent.click(screen.getByRole('button', { name: 'All 3' }))
    await userEvent.click(screen.getByRole('button', { name: 'Fun' }))
    expect(titles()).toEqual(['Climb', 'Picnic'])
  })

  it('completes and reopens a goal', async () => {
    const set = vi.spyOn(goalsApi, 'setCompleted').mockResolvedValue(goals[0])
    renderWithProviders(<GoalsPage />)

    await userEvent.click(await screen.findByRole('button', { name: 'Mark completed: Climb' }))
    expect(set).toHaveBeenCalledWith('climb', true)

    await userEvent.click(screen.getByRole('button', { name: 'Completed 1' }))
    await userEvent.click(screen.getByRole('button', { name: 'Reopen “Picnic”' }))
    expect(set).toHaveBeenCalledWith('picnic', false)
  })

  it('creates a goal with a chosen tag, a typed tag and an image', async () => {
    const upload = vi.spyOn(filesApi, 'uploadImage').mockResolvedValue('file-1')
    const create = vi.spyOn(goalsApi, 'create').mockResolvedValue(goals[0])
    renderWithProviders(<GoalsPage />)

    await userEvent.click(await screen.findByRole('button', { name: 'New goal' }))
    const form = within(screen.getByRole('dialog'))
    await userEvent.type(form.getByLabelText('Title'), ' See the sea ')
    await userEvent.click(form.getByRole('button', { name: 'Chill' }))
    await userEvent.type(form.getByLabelText('Your own tag'), 'Travel')
    const photo = new File(['x'], 'sea.png', { type: 'image/png' })
    await userEvent.upload(form.getByLabelText('Add image'), photo)
    expect(upload).not.toHaveBeenCalled()
    await userEvent.click(form.getByRole('button', { name: 'Save' }))

    await waitFor(() =>
      expect(create).toHaveBeenCalledWith({
        title: 'See the sea',
        description: null,
        targetDate: null,
        tags: ['Chill', 'Travel'],
        imageFileId: 'file-1',
      }),
    )
    expect(upload).toHaveBeenCalledWith(photo)
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('keeps the form open and explains when the image is refused', async () => {
    vi.spyOn(filesApi, 'uploadImage').mockRejectedValue(new ApiError(415, 'file.type.notAllowed'))
    const save = vi.spyOn(goalsApi, 'save')
    renderWithProviders(<GoalsPage />)

    await userEvent.click(await screen.findByRole('button', { name: 'Edit “Climb”' }))
    const form = within(screen.getByRole('dialog'))
    await userEvent.upload(
      form.getByLabelText('Add image'),
      new File(['x'], 'a.png', { type: 'image/png' }),
    )
    await userEvent.click(form.getByRole('button', { name: 'Save' }))

    expect(await form.findByRole('alert')).toHaveTextContent('Only JPEG, PNG and WebP')
    expect(save).not.toHaveBeenCalled()
  })

  it('shows the vision board image only while the vision module is on', async () => {
    vi.spyOn(meApi, 'get').mockResolvedValue({ ...sampleMe, enabledModules: ['goals', 'vision'] })
    vi.spyOn(visionApi, 'get').mockResolvedValue({ boardImageFileId: 'board', sections: [] })
    renderWithProviders(<GoalsPage />)

    expect(await screen.findByRole('img', { name: 'Vision board' })).toHaveAttribute(
      'src',
      '/api/v1/files/board',
    )
  })
})

describe('filesApi', () => {
  it('refuses an image over 10 MB without sending it', async () => {
    const fetch = vi.spyOn(globalThis, 'fetch')
    const big = new File([new Uint8Array(10 * 1024 * 1024 + 1)], 'big.png')

    await expect(filesApi.uploadImage(big)).rejects.toMatchObject({ code: 'file.tooLarge' })
    expect(fetch).not.toHaveBeenCalled()
  })
})
