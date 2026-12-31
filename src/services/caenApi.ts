import type {
  CAENEntry,
  SearchResponse,
  Section,
  Division,
  Group,
  CAENv2Detail,
  CAENv3Predecesori,
  CorespondentaSearchResponse,
} from '../types/caen'
import { apiRequest } from './apiRequest'

export function searchCAEN(query: string, limit = 50, offset = 0, signal?: AbortSignal): Promise<SearchResponse> {
  const params = new URLSearchParams({ q: query, limit: String(limit), offset: String(offset) })
  return apiRequest(`/caen?${params}`, signal)
}

export function getCAENByCode(code: string, signal?: AbortSignal): Promise<CAENEntry> {
  return apiRequest(`/caen/${encodeURIComponent(code)}`, signal)
}

export function getSectiuni(signal?: AbortSignal): Promise<Section[]> {
  return apiRequest('/sectiuni', signal)
}

export function getDiviziuni(sectionCod: string, signal?: AbortSignal): Promise<Division[]> {
  return apiRequest(`/sectiuni/${encodeURIComponent(sectionCod)}/diviziuni`, signal)
}

export function getGrupe(divisionCod: string, signal?: AbortSignal): Promise<Group[]> {
  return apiRequest(`/diviziuni/${encodeURIComponent(divisionCod)}/grupe`, signal)
}

export function getClase(groupCod: string, signal?: AbortSignal): Promise<CAENEntry[]> {
  return apiRequest(`/grupe/${encodeURIComponent(groupCod)}/clase`, signal)
}

export function getCAENv2ByCode(cod: string, signal?: AbortSignal): Promise<CAENv2Detail> {
  return apiRequest(`/caen/v2/${encodeURIComponent(cod)}`, signal)
}

export function getCAENv3Predecesori(cod: string, signal?: AbortSignal): Promise<CAENv3Predecesori> {
  return apiRequest(`/caen/v3/${encodeURIComponent(cod)}/v2`, signal)
}

export function searchCorespondenta(
  params: { v2?: string; v3?: string; tip?: string; limit?: number; offset?: number },
  signal?: AbortSignal,
): Promise<CorespondentaSearchResponse> {
  const query = new URLSearchParams()
  if (params.v2) query.set('v2', params.v2)
  if (params.v3) query.set('v3', params.v3)
  if (params.tip) query.set('tip', params.tip)
  if (params.limit !== undefined) query.set('limit', String(params.limit))
  if (params.offset !== undefined) query.set('offset', String(params.offset))
  return apiRequest(`/caen/corespondenta?${query}`, signal)
}
