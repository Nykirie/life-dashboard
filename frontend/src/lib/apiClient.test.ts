import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError, apiRequest, setUnauthorizedHandler } from './apiClient'

afterEach(() => {
  vi.restoreAllMocks()
  document.cookie = 'XSRF-TOKEN=; expires=Thu, 01 Jan 1970 00:00:00 GMT'
})

describe('apiRequest', () => {
  it('sends the CSRF header on mutating requests', async () => {
    document.cookie = 'XSRF-TOKEN=abc123'
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response(null, { status: 204 }))
    await apiRequest('/tasks', { method: 'POST', body: '{}' })
    const headers = fetchMock.mock.calls[0][1]?.headers as Headers
    expect(headers.get('X-XSRF-TOKEN')).toBe('abc123')
  })

  it('accepts an answer without a body after creating something', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null, { status: 201 }))
    await expect(
      apiRequest('/meal-plan/entries', { method: 'POST', body: '{}' }),
    ).resolves.toBeUndefined()
  })

  it('does not call the unauthorized handler for wrong credentials', async () => {
    const handler = vi.fn()
    setUnauthorizedHandler(handler)
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ code: 'INVALID_CREDENTIALS' }), { status: 401 }),
    )
    await expect(apiRequest('/auth/login', { method: 'POST', body: '{}' })).rejects.toBeInstanceOf(
      ApiError,
    )
    expect(handler).not.toHaveBeenCalled()
  })

  it('calls the unauthorized handler when the session is missing', async () => {
    const handler = vi.fn()
    setUnauthorizedHandler(handler)
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ code: 'UNAUTHENTICATED' }), { status: 401 }),
    )
    await expect(apiRequest('/me')).rejects.toBeInstanceOf(ApiError)
    expect(handler).toHaveBeenCalled()
  })
})
