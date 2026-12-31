import { act, renderHook, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useAdresaMapPins } from '../useAdresaMapPins'
import { usePostalMapPins } from '../usePostalMapPins'
import type { AdresaCandidate, CodPostalEntry } from '../../types/postal'

const mocks = vi.hoisted(() => ({ geocodeAddress: vi.fn() }))
vi.mock('../../services/arcgisGeocoding', () => ({
  buildAddressQuery: vi.fn(entry => ({ singleLine: entry.strada_raw ?? '', hasStreet: Boolean(entry.strada_raw) })),
  buildAddressQueryFromCandidate: vi.fn(candidate => ({ singleLine: candidate.strada ?? '', hasStreet: Boolean(candidate.strada) })),
  geocodeAddress: mocks.geocodeAddress,
}))

function postalEntry(id: number, overrides: Partial<CodPostalEntry> = {}): CodPostalEntry {
  return {
    id,
    cod_postal: `01010${id}`,
    judet_raw: 'București',
    judet_norm: 'bucuresti',
    cod_judet: 1,
    localitate_raw: 'București',
    localitate_norm: 'bucuresti',
    localitate_parinte_raw: null,
    localitate_parinte_norm: null,
    cod_siruta: null,
    siruta_sirsup: null,
    siruta_niv: null,
    sector: null,
    tip_artera_raw: 'Str.',
    tip_artera_norm: 'str',
    strada_raw: `Strada ${id}`,
    strada_norm: `strada ${id}`,
    numar_raw: null,
    numar_tip: null,
    numar_min: null,
    numar_max: null,
    numar_open_ended: false,
    numar_paritate: null,
    oficiu_distribuire: null,
    sursa: null,
    sursa_versiune: null,
    ...overrides,
  }
}

function candidate(overrides: Partial<AdresaCandidate> = {}): AdresaCandidate {
  return {
    source: 'local',
    judet: 'Cluj',
    localitate: 'Cluj-Napoca',
    strada: 'Testării',
    cod_postal: '400001',
    cod_siruta: 54975,
    lat: null,
    lon: null,
    score: null,
    formatted_address: null,
    ...overrides,
  }
}

function deferred<T>() {
  let resolve!: (value: T) => void
  let reject!: (reason?: unknown) => void
  const promise = new Promise<T>((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

beforeEach(() => mocks.geocodeAddress.mockReset())
afterEach(() => vi.restoreAllMocks())

describe('usePostalMapPins', () => {
  it('maps successful geocoding results and reports missing entries', async () => {
    const entries = [postalEntry(1), postalEntry(2)]
    mocks.geocodeAddress
      .mockResolvedValueOnce({ lat: 44.4, lon: 26.1, matchAddress: 'Street 1' })
      .mockResolvedValueOnce(null)
    const { result } = renderHook(() => usePostalMapPins(entries))

    await waitFor(() => expect(result.current.geocoding).toBe(false))
    expect(result.current.pins).toEqual([{
      id: 1,
      lat: 44.4,
      lon: 26.1,
      codPostal: '010101',
      ruleLabel: 'Str. Strada 1',
    }])
    expect(result.current.notFound).toEqual([{ id: 2, codPostal: '010102', strada: 'Strada 2' }])
  })

  it('limits requests to the configured count and reports truncation', async () => {
    const entries = [postalEntry(1), postalEntry(2), postalEntry(3)]
    mocks.geocodeAddress.mockResolvedValue(null)
    const { result } = renderHook(() => usePostalMapPins(entries, 2))

    await waitFor(() => expect(result.current.geocoding).toBe(false))
    expect(mocks.geocodeAddress).toHaveBeenCalledTimes(2)
    expect(result.current.truncatedCount).toBe(1)
    expect(result.current.notFound).toHaveLength(2)
  })

  it('cancels the obsolete request when entries change and only publishes the current result', async () => {
    const pending = deferred<{ lat: number; lon: number; matchAddress: string } | null>()
    mocks.geocodeAddress
      .mockReturnValueOnce(pending.promise)
      .mockResolvedValueOnce({ lat: 45, lon: 26, matchAddress: 'Current' })
    const { result, rerender } = renderHook(({ entries }) => usePostalMapPins(entries), {
      initialProps: { entries: [postalEntry(1)] as CodPostalEntry[] | null },
    })
    await waitFor(() => expect(mocks.geocodeAddress).toHaveBeenCalledTimes(1))
    const oldSignal = mocks.geocodeAddress.mock.calls[0][1] as AbortSignal

    rerender({ entries: [postalEntry(2)] })
    await waitFor(() => expect(result.current.pins).toEqual([{
      id: 2,
      lat: 45,
      lon: 26,
      codPostal: '010102',
      ruleLabel: 'Str. Strada 2',
    }]))
    expect(oldSignal.aborted).toBe(true)
    expect(result.current.notFound).toEqual([])
    pending.reject(new DOMException('Aborted', 'AbortError'))
    await act(async () => { await pending.promise.catch(() => undefined) })
    expect(result.current.pins[0].id).toBe(2)
    expect(result.current.notFound).toEqual([])
  })

  it('aborts pending geocoding on unmount', async () => {
    const pending = deferred<{ lat: number; lon: number; matchAddress: string } | null>()
    const entries = [postalEntry(1)]
    mocks.geocodeAddress.mockReturnValue(pending.promise)
    const { unmount } = renderHook(() => usePostalMapPins(entries))
    await waitFor(() => expect(mocks.geocodeAddress).toHaveBeenCalledOnce())
    const signal = mocks.geocodeAddress.mock.calls[0][1] as AbortSignal

    unmount()
    expect(signal.aborted).toBe(true)
    pending.resolve(null)
  })

  it('clears results for empty entries without making a geocoding request', async () => {
    const initialEntries = [postalEntry(1)]
    const { result, rerender } = renderHook(({ entries }) => usePostalMapPins(entries), {
      initialProps: { entries: initialEntries as CodPostalEntry[] | null },
    })
    await waitFor(() => expect(mocks.geocodeAddress).toHaveBeenCalled())
    rerender({ entries: [] })

    expect(result.current).toMatchObject({ pins: [], notFound: [], geocoding: false, truncatedCount: 0 })
  })

})

describe('useAdresaMapPins', () => {
  it('uses backend coordinates directly and geocodes candidates missing either coordinate', async () => {
    const candidates = [
      candidate({ lat: 46.8, lon: 23.6 }),
      candidate({ lat: 46.9, lon: null, strada: 'Fallback Street' }),
    ]
    mocks.geocodeAddress.mockResolvedValue({ lat: 46.7, lon: 23.5, matchAddress: 'Geocoded' })
    const { result } = renderHook(() => useAdresaMapPins(candidates))

    await waitFor(() => expect(result.current.geocoding).toBe(false))
    expect(mocks.geocodeAddress).toHaveBeenCalledOnce()
    expect(result.current.pins).toEqual([
      { id: 0, lat: 46.8, lon: 23.6, codPostal: '400001', ruleLabel: 'Testării' },
      { id: 1, lat: 46.7, lon: 23.5, codPostal: '400001', ruleLabel: 'Fallback Street' },
    ])
  })

  it('uses the missing postal label and locality label when optional fields are absent', async () => {
    const candidates = [candidate({ cod_postal: null, strada: null })]
    mocks.geocodeAddress.mockResolvedValue({ lat: 46, lon: 24, matchAddress: '' })
    const { result } = renderHook(() => useAdresaMapPins(candidates))

    await waitFor(() => expect(result.current.geocoding).toBe(false))
    expect(result.current.pins).toEqual([{
      id: 0,
      lat: 46,
      lon: 24,
      codPostal: '—',
      ruleLabel: 'Cluj-Napoca, Cluj',
    }])
  })

  it('maps a failed geocode to not-found and applies the configured limit', async () => {
    const candidates = [candidate(), candidate({ strada: 'Other Street' })]
    mocks.geocodeAddress.mockResolvedValueOnce(null)
    const { result } = renderHook(() => useAdresaMapPins(candidates, 1))

    await waitFor(() => expect(result.current.geocoding).toBe(false))
    expect(mocks.geocodeAddress).toHaveBeenCalledOnce()
    expect(result.current.pins).toEqual([])
    expect(result.current.notFound).toEqual([{ id: 0, codPostal: '400001', strada: 'Testării' }])
    expect(result.current.truncatedCount).toBe(1)
  })

  it('does not publish an aborted request after candidates are replaced', async () => {
    const pending = deferred<{ lat: number; lon: number; matchAddress: string } | null>()
    mocks.geocodeAddress
      .mockReturnValueOnce(pending.promise)
      .mockResolvedValueOnce({ lat: 44, lon: 25, matchAddress: 'Current' })
    const { result, rerender } = renderHook(({ candidates }) => useAdresaMapPins(candidates), {
      initialProps: { candidates: [candidate()] as AdresaCandidate[] | null },
    })
    await waitFor(() => expect(mocks.geocodeAddress).toHaveBeenCalledTimes(1))
    const oldSignal = mocks.geocodeAddress.mock.calls[0][1] as AbortSignal

    rerender({ candidates: [candidate({ strada: 'Current Street' })] })
    await waitFor(() => expect(result.current.pins).toEqual([{
      id: 0,
      lat: 44,
      lon: 25,
      codPostal: '400001',
      ruleLabel: 'Current Street',
    }]))
    expect(oldSignal.aborted).toBe(true)
    pending.reject(new DOMException('Aborted', 'AbortError'))
    await act(async () => { await pending.promise.catch(() => undefined) })
    expect(result.current.notFound).toEqual([])
  })


  it('aborts pending geocoding on unmount and clears for empty candidates', async () => {
    const pending = deferred<{ lat: number; lon: number; matchAddress: string } | null>()
    const initialCandidates = [candidate()]
    mocks.geocodeAddress.mockReturnValue(pending.promise)
    const { unmount } = renderHook(({ candidates }) => useAdresaMapPins(candidates), {
      initialProps: { candidates: initialCandidates as AdresaCandidate[] | null },
    })
    await waitFor(() => expect(mocks.geocodeAddress).toHaveBeenCalledOnce())
    const signal = mocks.geocodeAddress.mock.calls[0][1] as AbortSignal
    unmount()
    expect(signal.aborted).toBe(true)

    const empty = renderHook(({ candidates }) => useAdresaMapPins(candidates), {
      initialProps: { candidates: initialCandidates as AdresaCandidate[] | null },
    })
    await waitFor(() => expect(mocks.geocodeAddress).toHaveBeenCalledTimes(2))
    empty.rerender({ candidates: [] })
    expect(empty.result.current).toMatchObject({ pins: [], notFound: [], geocoding: false, truncatedCount: 0 })
    pending.resolve(null)
  })
})
