import type { ZiLibera, PunteRecomandare } from '../types/zileLibere'
import { apiRequest } from './apiRequest'

export function getZileLibere(signal?: AbortSignal): Promise<ZiLibera[]> {
  return apiRequest('/zilelibere', signal)
}

export function getZileLibereByLuna(luna: number, signal?: AbortSignal): Promise<ZiLibera[]> {
  return apiRequest(`/zilelibere/luna/${luna}`, signal)
}

export function getPunti(maxZileConcediu = 4, minZileLibere = 3, signal?: AbortSignal): Promise<PunteRecomandare[]> {
  const params = new URLSearchParams({
    max_zile_concediu: String(maxZileConcediu),
    min_zile_libere: String(minZileLibere),
  })
  return apiRequest(`/zilelibere/punti?${params}`, signal)
}
