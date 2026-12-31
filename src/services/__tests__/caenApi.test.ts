import { afterEach, describe, expect, it, vi } from 'vitest'
import { searchCAEN } from '../caenApi'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

describe('searchCAEN', () => {
  it('uses the configured base URL, encoded query parameters, and supplied signal', async () => {
    vi.stubEnv('VITE_API_BASE_URL', 'https://api.example.test/api/')
    const fetchMock = vi.fn().mockResolvedValue(new Response('{"total":0,"results":[]}', { status: 200 }))
    vi.stubGlobal('fetch', fetchMock)
    const controller = new AbortController()

    await searchCAEN('grain & flour', 12, 3, controller.signal)

    expect(fetchMock).toHaveBeenCalledOnce()
    expect(fetchMock.mock.calls[0][0]).toBe('https://api.example.test/api/caen?q=grain+%26+flour&limit=12&offset=3')
    expect(fetchMock.mock.calls[0][1]).toMatchObject({ signal: controller.signal })
  })
})
