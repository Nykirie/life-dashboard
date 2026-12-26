import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import { renderWithProviders } from '@/test/renderApp'
import VisionBoardPage from './VisionBoardPage'
import { visionApi } from './api'

afterEach(() => vi.restoreAllMocks())

it('shows the picture and removes it', async () => {
  vi.spyOn(visionApi, 'get').mockResolvedValue({ boardImageFileId: 'board' })
  const set = vi.spyOn(visionApi, 'setBoardImage').mockResolvedValue(undefined)
  renderWithProviders(<VisionBoardPage />)

  expect(await screen.findByRole('img', { name: 'Vision board' })).toHaveAttribute(
    'src',
    '/api/v1/files/board',
  )
  await userEvent.click(screen.getByRole('button', { name: 'Remove image' }))
  await waitFor(() => expect(set).toHaveBeenCalledWith(null))
})
