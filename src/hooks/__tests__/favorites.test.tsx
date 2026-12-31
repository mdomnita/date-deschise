import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useCAENFavorites } from '../useCAENFavorites'
import { useSirutaFavorites } from '../useSirutaFavorites'
import type { CAENEntry } from '../../types/caen'
import type { LocalitateEntry } from '../../types/siruta'

const caenEntry: CAENEntry = {
  cod_caen: '6201',
  denumire: 'Activități de realizare a softului la comandă',
  sectiune_cod: 'J',
  sectiune: 'Informații și comunicații',
  diviziune_cod: '62',
  diviziune: 'Servicii IT',
  grupa_cod: '620',
  grupa: 'Servicii de programare',
}

const localitateEntry: LocalitateEntry = {
  cod_siruta: 1234,
  denumire: 'Exemplu',
  tip_cod: 3,
  tip_abrev: 'mun.',
  tip_denumire: 'Municipiu',
  cod_judet: 1,
  judet_denumire: 'Test',
}

afterEach(() => {
  localStorage.clear()
  vi.restoreAllMocks()
})

describe('favorite hooks', () => {
  it('updates CAEN favorites in memory when localStorage writes fail', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Storage unavailable', 'QuotaExceededError')
    })
    const { result } = renderHook(() => useCAENFavorites())

    act(() => result.current.toggleFavorite(caenEntry))

    expect(result.current.favorites).toEqual([caenEntry])
    expect(result.current.isFavorite(caenEntry.cod_caen)).toBe(true)
  })

  it('updates SIRUTA favorites in memory when localStorage writes fail', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Storage unavailable', 'QuotaExceededError')
    })
    const { result } = renderHook(() => useSirutaFavorites())

    act(() => result.current.toggleFavorite(localitateEntry))

    expect(result.current.favorites).toEqual([localitateEntry])
    expect(result.current.isFavorite(localitateEntry.cod_siruta)).toBe(true)
  })

  it('persists and removes a favorite during toggles', () => {
    const { result } = renderHook(() => useCAENFavorites())

    act(() => result.current.toggleFavorite(caenEntry))
    expect(JSON.parse(localStorage.getItem('caen_favorites') ?? '[]')).toEqual([caenEntry])

    act(() => result.current.toggleFavorite(caenEntry))
    expect(result.current.favorites).toEqual([])
    expect(JSON.parse(localStorage.getItem('caen_favorites') ?? '[]')).toEqual([])
  })
})
