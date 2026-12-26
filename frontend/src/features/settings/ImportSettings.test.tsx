import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from '@/test/renderApp'
import { ImportSettings } from './ImportSettings'
import { importApi } from './importApi'

const json = (text: string) => new File([text], 'notion.json', { type: 'application/json' })

afterEach(() => vi.restoreAllMocks())

describe('ImportSettings', () => {
  it('sends the file and says what was added', async () => {
    const run = vi
      .spyOn(importApi, 'run')
      .mockResolvedValue({ goals: 23, visionSections: 7, skipped: 1 })
    renderWithProviders(<ImportSettings />)

    await userEvent.upload(screen.getByLabelText('Choose file'), json('{"goals":[]}'))

    expect(await screen.findByRole('status')).toHaveTextContent(
      'Added 23 goals and 7 vision sections. Skipped as already there: 1.',
    )
    expect(run).toHaveBeenCalledWith({ goals: [] })
  })

  it('explains when the file is not JSON', async () => {
    const run = vi.spyOn(importApi, 'run')
    renderWithProviders(<ImportSettings />)

    await userEvent.upload(screen.getByLabelText('Choose file'), json('hello'))

    expect(await screen.findByRole('alert')).toHaveTextContent('not a JSON file')
    expect(run).not.toHaveBeenCalled()
  })
})
