import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useCAENSearch } from '../useCAENSearch'

const mocks = vi.hoisted(() => ({ searchCAEN: vi.fn() }))
vi.mock('../../services/caenApi', () => ({ searchCAEN: mocks.searchCAEN }))

afterEach(() => {
  vi.useRealTimers()
  mocks.searchCAEN.mockReset()
})

describe('useCAENSearch', () => {
  it('returns an empty state for blank input and aborts an obsolete search', async () => {
    let resolveRequest!: (value: { total: number; results: [] }) => void
    const pending = new Promise<{ total: number; results: [] }>(resolve => { resolveRequest = resolve })
    mocks.searchCAEN.mockReturnValue(pending)
    vi.useFakeTimers()
    const { result, rerender } = renderHook(({ query }) => useCAENSearch(query), {
      initialProps: { query: 'programming' },
    })

    await act(async () => { vi.advanceTimersByTime(300) })
    expect(mocks.searchCAEN).toHaveBeenCalledOnce()
    const signal = mocks.searchCAEN.mock.calls[0][3] as AbortSignal
    rerender({ query: '  ' })

    expect(result.current).toEqual({ results: [], total: 0, loading: false, error: null })
    expect(signal.aborted).toBe(true)
    resolveRequest({ total: 0, results: [] })
  })
})
