import { afterEach, describe, expect, it, vi } from 'vitest'
import { buildAddressQuery, buildAddressQueryFromCandidate, geocodeAddress } from '../arcgisGeocoding'
import type { AdresaCandidate, CodPostalEntry } from '../../types/postal'

const postalEntry: CodPostalEntry = {
  id: 21,
  cod_postal: '010101',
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
  strada_raw: 'Exemplu',
  strada_norm: 'exemplu',
  numar_raw: '12A',
  numar_tip: null,
  numar_min: null,
  numar_max: null,
  numar_open_ended: false,
  numar_paritate: null,
  oficiu_distribuire: null,
  sursa: null,
  sursa_versiune: null,
}

const candidate: AdresaCandidate = {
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
}

afterEach(() => vi.unstubAllGlobals())

describe('ArcGIS geocoding', () => {
  it('builds a street-level query from a postal entry, including number', () => {
    expect(buildAddressQuery(postalEntry)).toEqual({
      singleLine: 'Str. Exemplu 12A, București, București, Romania',
      hasStreet: true,
    })
  })

  it('builds a query from an address candidate and marks whether it includes a street', () => {
    expect(buildAddressQueryFromCandidate(candidate)).toEqual({
      singleLine: 'Testării, Cluj-Napoca, Cluj, Romania',
      hasStreet: true,
    })
    expect(buildAddressQueryFromCandidate({ ...candidate, strada: null })).toEqual({
      singleLine: 'Cluj-Napoca, Cluj, Romania',
      hasStreet: false,
    })
  })

  it('maps ArcGIS x/y coordinates to lon/lat and sends the supplied abort signal', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({
      candidates: [{
        location: { x: 24.9, y: 45.7 },
        attributes: { Addr_type: 'StreetAddress', Match_addr: 'Testării, Cluj-Napoca' },
      }],
    }), { status: 200 }))
    vi.stubGlobal('fetch', fetchMock)
    const controller = new AbortController()

    await expect(geocodeAddress(buildAddressQueryFromCandidate(candidate), controller.signal)).resolves.toEqual({
      lat: 45.7,
      lon: 24.9,
      matchAddress: 'Testării, Cluj-Napoca',
    })
    expect(fetchMock.mock.calls[0][1]).toMatchObject({ signal: controller.signal })
    expect(String(fetchMock.mock.calls[0][0])).toContain('SingleLine=Test%C4%83rii%2C+Cluj-Napoca%2C+Cluj%2C+Romania')
  })

  it.each([
    ['empty candidate list', { candidates: [] }],
    ['missing candidates field', {}],
    ['null candidates field', { candidates: null }],
    ['candidate without coordinates', { candidates: [{ attributes: { Addr_type: 'StreetAddress' } }] }],
    ['coarse fallback for street query', {
      candidates: [{ location: { x: 24, y: 46 }, attributes: { Addr_type: 'Locality' } }],
    }],
  ])('returns null for %s', async (_label, payload) => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify(payload), { status: 200 })))
    await expect(geocodeAddress(buildAddressQueryFromCandidate(candidate))).resolves.toBeNull()
  })

  it('allows a locality result when no street was requested', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({
      candidates: [{ location: { x: 25, y: 46 }, attributes: { Addr_type: 'Locality' } }],
    }), { status: 200 })))

    await expect(geocodeAddress(buildAddressQueryFromCandidate({ ...candidate, strada: null }))).resolves.toMatchObject({
      lat: 46,
      lon: 25,
    })
  })

  it.each([
    ['HTTP error', () => new Response('unavailable', { status: 503 })],
    ['invalid JSON', () => new Response('{', { status: 200 })],
  ])('returns null for an ArcGIS %s', async (_label, response) => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response()))
    await expect(geocodeAddress(buildAddressQueryFromCandidate(candidate))).resolves.toBeNull()
  })

  it('returns null on network failure and propagates cancellation', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValueOnce(new TypeError('network down')))
    await expect(geocodeAddress(buildAddressQueryFromCandidate(candidate))).resolves.toBeNull()

    const controller = new AbortController()
    vi.stubGlobal('fetch', vi.fn((_url: string, init?: RequestInit) => new Promise((_resolve, reject) => {
      init?.signal?.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')))
    })))
    const request = geocodeAddress(buildAddressQueryFromCandidate(candidate), controller.signal)
    controller.abort()
    await expect(request).rejects.toMatchObject({ name: 'AbortError' })
  })
})
