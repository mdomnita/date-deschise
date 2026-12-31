import type {
  CautareCoduriPostaleParams,
  CodPostalEntry,
  CodPostalSearchResponse,
  RezolvareAdresaResponse,
} from '../types/postal'
import { apiRequest } from './apiRequest'

export function rezolvaAdresa(adresa: string, signal?: AbortSignal): Promise<RezolvareAdresaResponse> {
  const params = new URLSearchParams({ adresa })
  return apiRequest(`/coduripostale/rezolvare?${params}`, signal)
}

export function cautaCoduriPostale(
  filters: CautareCoduriPostaleParams,
  signal?: AbortSignal,
): Promise<CodPostalSearchResponse> {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined && value !== '') params.set(key, String(value))
  }
  return apiRequest(`/coduripostale/cautare?${params}`, signal)
}

export function getCodPostal(cod: string, signal?: AbortSignal): Promise<CodPostalEntry[]> {
  return apiRequest(`/coduripostale/${encodeURIComponent(cod)}`, signal)
}
