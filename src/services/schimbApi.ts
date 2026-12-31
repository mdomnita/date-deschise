import type { ValutaInfo, CursZi, CursIstoricPunct } from '../types/schimb'
import { apiRequest } from './apiRequest'

export function getValute(signal?: AbortSignal): Promise<ValutaInfo[]> {
  return apiRequest('/schimb/valute', signal)
}

export function getValuteByData(data: string, signal?: AbortSignal): Promise<ValutaInfo[]> {
  return apiRequest(`/schimb/valute/${encodeURIComponent(data)}`, signal)
}

export function getCursZi(valuta: string, data: string, signal?: AbortSignal): Promise<CursZi> {
  return apiRequest(`/schimb/curs/${encodeURIComponent(valuta)}/${encodeURIComponent(data)}`, signal)
}

export function getIstoricCurs(valuta: string, from: string, to: string, signal?: AbortSignal): Promise<CursIstoricPunct[]> {
  let queryFrom = from
  let queryTo = to

  if (valuta === 'BGN') {
    const cutoff = '2025-12-31'
    if (queryTo > cutoff) queryTo = cutoff
    if (queryFrom > cutoff) {
      const dFrom = new Date(from)
      const dTo = new Date(to)
      const diffTime = Math.abs(dTo.getTime() - dFrom.getTime())
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
      const newFrom = new Date('2025-12-31')
      newFrom.setDate(newFrom.getDate() - diffDays)
      queryFrom = `${newFrom.getFullYear()}-${String(newFrom.getMonth() + 1).padStart(2, '0')}-${String(newFrom.getDate()).padStart(2, '0')}`
    }
  }

  const params = new URLSearchParams({ from: queryFrom, to: queryTo })
  return apiRequest(`/schimb/istoric/${encodeURIComponent(valuta)}?${params}`, signal)
}
