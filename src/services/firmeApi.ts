import type {
  CompanySearchResponse,
  CompanyAutocompleteResponse,
  CompanyOut,
  BilantResponse,
  CompanyFinancialsResponse,
  CompanyFinancialsData,
  CompanyCaenResponse,
  CompanyRepresentativesResponse,
} from '../types/firme'
import { apiRequest } from './apiRequest'

export function searchCompanii(q: string, limit = 1, signal?: AbortSignal): Promise<CompanySearchResponse> {
  const params = new URLSearchParams({ q, limit: String(limit) })
  return apiRequest(`/companii/search?${params}`, signal)
}

export function autocompleteCompanii(q: string, limit = 10, signal?: AbortSignal): Promise<CompanyAutocompleteResponse> {
  const params = new URLSearchParams({ q, limit: String(limit) })
  return apiRequest(`/companii/autocomplete?${params}`, signal)
}

export function getCompanie(cui: number | string, signal?: AbortSignal): Promise<CompanyOut> {
  return apiRequest(`/companii/${encodeURIComponent(String(cui))}`, signal)
}

export function getCompanieCaen(cui: number | string, signal?: AbortSignal): Promise<CompanyCaenResponse> {
  return apiRequest(`/companii/${encodeURIComponent(String(cui))}/caen`, signal)
}

export function getCompanyRepresentatives(cui: number | string, signal?: AbortSignal): Promise<CompanyRepresentativesResponse> {
  return apiRequest(`/companii/${encodeURIComponent(String(cui))}/representatives`, signal)
}

export function getBilant(cui: number | string, ani?: number[], signal?: AbortSignal): Promise<BilantResponse> {
  const encodedCui = encodeURIComponent(String(cui))
  if (!ani || ani.length === 0) {
    return apiRequest(`/companii/${encodedCui}/bilant/ultimul-an`, signal)
  }

  const params = new URLSearchParams()
  ani.forEach(an => params.append('ani', String(an)))
  return apiRequest(`/companii/${encodedCui}/bilant?${params}`, signal)
}

export interface FinanciarQuery {
  ani?: number[]
  anStart?: number
  anEnd?: number
}

export function getFinanciar(
  cui: number | string,
  query?: FinanciarQuery,
  signal?: AbortSignal,
): Promise<CompanyFinancialsResponse> {
  const params = new URLSearchParams()
  if (query?.ani && query.ani.length > 0) {
    query.ani.forEach(an => params.append('ani', String(an)))
  } else {
    if (query?.anStart != null) params.append('an_start', String(query.anStart))
    if (query?.anEnd != null) params.append('an_end', String(query.anEnd))
  }
  const qs = params.toString() ? `?${params}` : ''
  return apiRequest(`/companii/${encodeURIComponent(String(cui))}/financiar${qs}`, signal)
}

export async function getCompanyFinancials(
  cui: number | string,
  query?: FinanciarQuery,
  signal?: AbortSignal,
): Promise<CompanyFinancialsData> {
  try {
    const data = await getFinanciar(cui, query, signal)
    return { ...data, warning: null }
  } catch (err) {
    if (signal?.aborted || !(err instanceof Error) || err.message !== 'HTTP 404') throw err

    const ani = query?.ani && query.ani.length > 0
      ? query.ani
      : query?.anStart != null && query?.anEnd != null
        ? Array.from({ length: query.anEnd - query.anStart + 1 }, (_, i) => query.anStart! + i)
        : undefined

    const bilant = await getBilant(cui, ani, signal)
    return {
      cui: bilant.cui,
      name: bilant.name,
      fields: [...new Set(bilant.years.flatMap(y => y.indicators.map(i => i.label)))],
      years: bilant.years.map(y => ({
        an: y.year,
        sursa: 'anaf_live',
        caen: bilant.caen_code ? `${bilant.caen_code} - ${bilant.caen_label}` : null,
        values: Object.fromEntries(y.indicators.map(i => [i.label, i.value])),
      })),
      warning: bilant.warning,
    }
  }
}
