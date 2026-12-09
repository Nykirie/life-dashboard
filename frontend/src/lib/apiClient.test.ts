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

  it('calls the unauthorized handler on 401 and throws ApiError', async () => {
    const handler = vi.fn()
    setUnauthorizedHandler(handler)
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ code: 'auth.required' }), { status: 401 }),
    )
    await expect(apiRequest('/me')).rejects.toBeInstanceOf(ApiError)
    expect(handler).toHaveBeenCalled()
  })
})
