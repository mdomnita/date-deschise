import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiRequestError, requestJson } from '../apiRequest'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('requestJson', () => {
  it('returns parsed JSON for a successful response', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{"ok":true}', { status: 200 })))

    await expect(requestJson<{ ok: boolean }>('https://api.example.test/items')).resolves.toEqual({ ok: true })
  })

  it('reports HTTP status without exposing response content', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('private response body', { status: 503 })))

    await expect(requestJson('https://api.example.test/items')).rejects.toMatchObject({
      name: 'ApiRequestError',
      code: 'HTTP_ERROR',
      status: 503,
      message: 'HTTP 503',
    })
  })

  it('wraps network failures in a consistent error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('network down')))

    await expect(requestJson('https://api.example.test/items')).rejects.toMatchObject({
      code: 'NETWORK_ERROR',
      status: null,
      message: 'Network request failed',
    })
  })

  it('reports malformed JSON as an invalid response', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{', { status: 200 })))
    const request = requestJson('https://api.example.test/items')

    await expect(request).rejects.toBeInstanceOf(ApiRequestError)
    await expect(request).rejects.toMatchObject({ code: 'INVALID_RESPONSE' })
  })

  it('propagates abort errors without wrapping them', async () => {
    vi.stubGlobal('fetch', vi.fn((_url: string, init?: RequestInit) => new Promise((_resolve, reject) => {
      init?.signal?.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')))
    })))
    const controller = new AbortController()
    const request = requestJson('https://api.example.test/items', controller.signal)
    controller.abort()

    await expect(request).rejects.toMatchObject({ name: 'AbortError' })
  })
})
