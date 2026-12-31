import type { LocalitateEntry, LocalitateSearchResponse, Judet } from '../types/siruta'
import { apiRequest } from './apiRequest'

export function searchLocalitati(
  query: string,
  limit = 50,
  offset = 0,
  signal?: AbortSignal,
): Promise<LocalitateSearchResponse> {
  const params = new URLSearchParams({ q: query, limit: String(limit), offset: String(offset) })
  return apiRequest(`/siruta/cautare?${params}`, signal)
}

export function getLocalitate(cod: number, signal?: AbortSignal): Promise<LocalitateEntry> {
  return apiRequest(`/siruta/localitate/${cod}`, signal)
}

export function getJudete(signal?: AbortSignal): Promise<Judet[]> {
  return apiRequest('/siruta/judete', signal)
}

export function getLocalitatiByJudet(codJudet: number, signal?: AbortSignal): Promise<LocalitateEntry[]> {
  return apiRequest(`/siruta/judet/${codJudet}`, signal)
}
