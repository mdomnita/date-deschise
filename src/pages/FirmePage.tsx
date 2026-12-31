import { useState, useRef, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { searchCompanii, autocompleteCompanii, getCompanie, getCompanieCaen } from '../services/firmeApi'
import { CompanyMap } from '../components/CompanyMap'
import { CompanyRepresentatives } from '../components/CompanyRepresentatives'
import type {
  CompanyOut,
  CompanySearchItem,
  CompanyAutocompleteItem,
  CompanyCaenItem,
  CompanyCaenResponse,
} from '../types/firme'

type SearchMode = 'name' | 'cui'

function CaenCodeBadge({ item }: { item: CompanyCaenItem }) {
  return (
    <Link
      to={`/caen?q=${encodeURIComponent(item.caen_code)}`}
      className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-2.5 py-1.5 font-mono text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
    >
      {item.caen_code}
      {item.caen_version && (
        <span className="font-sans font-normal text-blue-500">Rev. {item.caen_version}</span>
      )}
    </Link>
  )
}

function DetailRow({ label, value }: { label: string; value: string | null | undefined }) {
  if (!value) return null
  return (
    <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
      <dt className="w-44 shrink-0 text-sm font-medium text-gray-400">{label}</dt>
      <dd className="text-sm text-gray-900 break-words">{value}</dd>
    </div>
  )
}

function buildAddress(c: CompanyOut): string | null {
  const parts: string[] = []
  if (c.street) {
    let streetPart = `Str. ${c.street}`
    if (c.street_number) streetPart += ` nr. ${c.street_number}`
    parts.push(streetPart)
  }
  if (c.building) parts.push(`Bloc ${c.building}`)
  if (c.staircase) parts.push(`Sc. ${c.staircase}`)
  if (c.floor) parts.push(`Et. ${c.floor}`)
  if (c.apartment) parts.push(`Ap. ${c.apartment}`)
  if (c.postal_code) parts.push(`CP ${c.postal_code}`)
  if (c.locality) parts.push(c.locality)
  if (c.sector) parts.push(`Sector ${c.sector}`)
  if (c.county) parts.push(c.county)
  if (c.country && c.country.toLowerCase() !== 'romania' && c.country.toLowerCase() !== 'românia') {
    parts.push(c.country)
  }
  return parts.length > 0 ? parts.join(', ') : null
}

function CompanyDetail({ company }: { company: CompanyOut }) {
  const [caen, setCaen] = useState<CompanyCaenResponse | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    async function loadCaen() {
      setCaen(null)
      try {
        const data = await getCompanieCaen(company.cui, controller.signal)
        if (!controller.signal.aborted) setCaen(data)
      } catch {
        if (!controller.signal.aborted) setCaen(null)
      }
    }

    void loadCaen()
    return () => controller.abort()
  }, [company.cui])

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <span className="rounded-lg bg-indigo-50 px-3 py-1.5 font-mono text-sm font-semibold text-indigo-700">
            CUI {company.cui}
          </span>
          {company.registration_number && (
            <span className="rounded-lg bg-gray-50 px-3 py-1.5 font-mono text-sm text-gray-500">
              {company.registration_number}
            </span>
          )}
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-gray-900">{company.name}</h2>
        {company.legal_form && (
          <p className="mt-1 text-sm text-gray-500">{company.legal_form}</p>
        )}
        <div className="mt-5 border-t border-gray-100 pt-4">
          <Link
            to={`/date-financiare?cui=${company.cui}`}
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-50 px-4 py-2 text-sm font-medium text-teal-700 transition hover:bg-teal-100"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 3v18h18" />
              <path d="m19 9-5 5-4-4-3 3" />
            </svg>
            Date financiare
          </Link>
        </div>
      </div>

      <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <h3 className="mb-4 text-xs font-semibold uppercase tracking-wider text-gray-400">
          Informații generale
        </h3>
        <dl className="space-y-3">
          <DetailRow label="Data înregistrării" value={company.registration_date} />
          <DetailRow label="Formă juridică" value={company.legal_form} />
          <DetailRow label="EUID" value={company.euid} />
          {company.website && (
            <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
              <dt className="w-44 shrink-0 text-sm font-medium text-gray-400">Website</dt>
              <dd className="text-sm">
                <a
                  href={company.website.startsWith('http') ? company.website : `https://${company.website}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-indigo-600 hover:underline"
                >
                  {company.website}
                </a>
              </dd>
            </div>
          )}
          <DetailRow label="Țara societate-mamă" value={company.parent_company_country} />
        </dl>
      </section>

      <CompanyRepresentatives
        key={company.cui}
        cui={company.cui}
        initialRepresentatives={company.representatives}
        headingLevel="h3"
      />

      {caen?.principal && (
        <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-xs font-semibold uppercase tracking-wider text-gray-400">
            Activitate CAEN
          </h3>
          <div className="space-y-3">
            <div>
              <p className="mb-1.5 text-xs font-medium text-gray-400">Activitate principală</p>
              <CaenCodeBadge item={caen.principal} />
            </div>
            {caen.secundare.length > 0 && (
              <div>
                <p className="mb-1.5 text-xs font-medium text-gray-400">Activități secundare</p>
                <div className="flex flex-wrap gap-2">
                  {caen.secundare.map(item => (
                    <CaenCodeBadge key={item.caen_code} item={item} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <h3 className="mb-4 text-xs font-semibold uppercase tracking-wider text-gray-400">
          Adresă
        </h3>
        <dl className="space-y-3">
          <DetailRow label="Adresă completă" value={buildAddress(company)} />
          <DetailRow label="Localitate" value={company.locality} />
          <DetailRow label="Sector" value={company.sector} />
          <DetailRow label="Județ" value={company.county} />
          <DetailRow label="Cod poștal" value={company.postal_code} />
          <DetailRow label="Țară" value={company.country} />
          <DetailRow label="Info adiționale" value={company.address_extra} />
          <DetailRow
            label="Coordonate (sediu)"
            value={company.latitude != null && company.longitude != null
              ? `${company.latitude}, ${company.longitude}`
              : null}
          />
        </dl>
      </section>

      {company.latitude != null && company.longitude != null && (
        <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-xs font-semibold uppercase tracking-wider text-gray-400">
            Locație
          </h3>
          <CompanyMap
            name={company.name}
            address={buildAddress(company)}
            latitude={company.latitude}
            longitude={company.longitude}
          />
        </section>
      )}
    </div>
  )
}

export function FirmePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [initialSearch] = useState(() => ({
    mode: (searchParams.get('mod') === 'cui' ? 'cui' : 'name') as SearchMode,
    query: searchParams.get('q') ?? '',
  }))
  const { mode: initialMode, query: initialQuery } = initialSearch

  const [mode, setMode] = useState<SearchMode>(initialMode)
  const [query, setQuery] = useState(initialQuery)
  const [company, setCompany] = useState<CompanyOut | null>(null)
  const [results, setResults] = useState<CompanySearchItem[]>([])
  const [autocompleteResults, setAutocompleteResults] = useState<CompanyAutocompleteItem[]>([])
  const [autocompleteLoading, setAutocompleteLoading] = useState(false)
  const [autocompleteError, setAutocompleteError] = useState<string | null>(null)
  const [autocompleteOpen, setAutocompleteOpen] = useState(false)
  const [autocompleteActiveIndex, setAutocompleteActiveIndex] = useState(-1)
  const [notFound, setNotFound] = useState(false)
  const [loading, setLoading] = useState(() => {
    const query = initialQuery.trim()
    return Boolean(query) && (initialMode === 'cui' || query.length >= 3)
  })
  const [error, setError] = useState<string | null>(null)
  const abortRef = useRef<AbortController | null>(null)
  const autocompleteAbortRef = useRef<AbortController | null>(null)
  const autocompleteDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const autocompleteContainerRef = useRef<HTMLDivElement | null>(null)

  function clearAutocompleteState() {
    autocompleteAbortRef.current?.abort()
    if (autocompleteDebounceRef.current) {
      clearTimeout(autocompleteDebounceRef.current)
      autocompleteDebounceRef.current = null
    }
    setAutocompleteResults([])
    setAutocompleteLoading(false)
    setAutocompleteError(null)
    setAutocompleteActiveIndex(-1)
  }

  function scheduleAutocomplete(rawQuery: string) {
    if (autocompleteDebounceRef.current) {
      clearTimeout(autocompleteDebounceRef.current)
      autocompleteDebounceRef.current = null
    }
    autocompleteAbortRef.current?.abort()

    const q = rawQuery.trim()
    if (mode !== 'name' || q.length < 3) {
      setAutocompleteResults([])
      setAutocompleteLoading(false)
      setAutocompleteError(null)
      return
    }

    setAutocompleteLoading(true)
    setAutocompleteError(null)

    autocompleteDebounceRef.current = setTimeout(() => {
      const controller = new AbortController()
      autocompleteAbortRef.current = controller

      void (async () => {
        try {
          const data = await autocompleteCompanii(q, 8, controller.signal)
          if (!controller.signal.aborted) {
            setAutocompleteResults(data.results)
            setAutocompleteActiveIndex(-1)
          }
        } catch (err) {
          if (err instanceof Error && err.name !== 'AbortError') {
            if (err.message === 'HTTP 429') {
              setAutocompleteError('Prea multe cereri. Mai încearcă în câteva secunde.')
            } else {
              setAutocompleteError('Nu am putut încărca sugestiile momentan.')
            }
            setAutocompleteResults([])
          }
        } finally {
          if (!controller.signal.aborted) setAutocompleteLoading(false)
        }
      })()
    }, 500)
  }

  function switchMode(m: SearchMode) {
    setMode(m)
    setQuery('')
    setCompany(null)
    setResults([])
    setAutocompleteOpen(false)
    clearAutocompleteState()
    setNotFound(false)
    setError(null)
    setSearchParams({})
  }

  async function runSearch(q: string, searchMode: SearchMode) {
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    setLoading(true)
    setError(null)
    setCompany(null)
    setResults([])
    setNotFound(false)

    try {
      if (searchMode === 'cui') {
        const data = await getCompanie(q, controller.signal)
        if (controller.signal.aborted) return
        setCompany(data)
      } else {
        const { results } = await searchCompanii(q, 10, controller.signal)
        if (controller.signal.aborted) return
        if (results.length === 0) {
          setNotFound(true)
        } else {
          setResults(results)
        }
      }
    } catch (err) {
      if (controller.signal.aborted) return
      if (err instanceof Error && err.name !== 'AbortError') {
        if (searchMode === 'cui') {
          setError('Firma cu acest CUI nu a fost găsită sau a apărut o eroare.')
        } else {
          setError('A apărut o eroare la căutare. Încearcă din nou.')
        }
      }
    } finally {
      if (!controller.signal.aborted) setLoading(false)
    }
  }

  useEffect(() => () => {
    abortRef.current?.abort()
    autocompleteAbortRef.current?.abort()
    if (autocompleteDebounceRef.current) {
      clearTimeout(autocompleteDebounceRef.current)
      autocompleteDebounceRef.current = null
    }
  }, [])

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        autocompleteContainerRef.current &&
        !autocompleteContainerRef.current.contains(event.target as Node)
      ) {
        setAutocompleteOpen(false)
      }
    }

    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [])

  useEffect(() => {
    const q = initialQuery.trim()
    if (!q || (initialMode === 'name' && q.length < 3)) return

    const controller = new AbortController()
    abortRef.current = controller
    const request = initialMode === 'cui'
      ? getCompanie(q, controller.signal).then(data => {
          if (!controller.signal.aborted) setCompany(data)
        })
      : searchCompanii(q, 10, controller.signal).then(({ results: searchResults }) => {
          if (controller.signal.aborted) return
          if (searchResults.length === 0) setNotFound(true)
          else setResults(searchResults)
        })
    request
      .catch(err => {
        if (controller.signal.aborted || !(err instanceof Error) || err.name === 'AbortError') return
        setError(initialMode === 'cui'
          ? 'Firma cu acest CUI nu a fost gÄƒsitÄƒ sau a apÄƒrut o eroare.'
          : 'A apÄƒrut o eroare la cÄƒutare. ÃŽncearcÄƒ din nou.')
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [initialMode, initialQuery])

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    const q = query.trim()
    if (!q) return
    if (mode === 'name' && q.length < 3) return

    setAutocompleteOpen(false)
    clearAutocompleteState()
    setSearchParams(mode === 'cui' ? { q, mod: 'cui' } : { q })
    void runSearch(q, mode)
  }

  async function handleSelectAutocomplete(item: CompanyAutocompleteItem) {
    setAutocompleteOpen(false)
    clearAutocompleteState()
    setQuery(item.name)
    await handleSelectResult(item.cui)
  }

  function handleAutocompleteKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (mode !== 'name' || query.trim().length < 3) return

    if (e.key === 'Escape') {
      if (autocompleteOpen) {
        e.preventDefault()
        setAutocompleteOpen(false)
        setAutocompleteActiveIndex(-1)
      }
      return
    }

    if (!showAutocomplete || autocompleteResults.length === 0) return

    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setAutocompleteActiveIndex(i => Math.min(i + 1, autocompleteResults.length - 1))
      return
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault()
      setAutocompleteActiveIndex(i => Math.max(i - 1, 0))
      return
    }

    if (e.key === 'Enter' && autocompleteActiveIndex >= 0) {
      e.preventDefault()
      void handleSelectAutocomplete(autocompleteResults[autocompleteActiveIndex])
    }
  }

  async function handleSelectResult(cui: number) {
    clearAutocompleteState()
    setAutocompleteOpen(false)

    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    setLoading(true)
    setError(null)
    setNotFound(false)

    try {
      const data = await getCompanie(cui, controller.signal)
      if (controller.signal.aborted) return
      setCompany(data)
      setResults([])
    } catch (err) {
      if (controller.signal.aborted) return
      if (err instanceof Error && err.name !== 'AbortError') {
        setError('Firma cu acest CUI nu a fost găsită sau a apărut o eroare.')
      }
    } finally {
      if (!controller.signal.aborted) setLoading(false)
    }
  }

  const isCuiMode = mode === 'cui'
  const minLen = isCuiMode ? 1 : 3
  const showAutocomplete =
    mode === 'name'
    && autocompleteOpen
    && query.trim().length >= 3
    && (autocompleteLoading || autocompleteResults.length > 0 || autocompleteError != null)
  const canSubmit = !loading && query.trim().length >= minLen && (!isCuiMode || /^\d+$/.test(query.trim()))

  return (
    <main id="firme-page" className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div id="firme-header" className="mb-8 text-center">
        <h1 id="firme-title" className="mb-2 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
          Căutare Firme
        </h1>
        <p id="firme-subtitle" className="text-gray-500">Caută companii din România după denumire sau CUI</p>
      </div>

      {/* Mode toggle */}
      <div className="mb-6 flex justify-center">
        <div id="firme-mode-toggle" className="inline-flex rounded-xl border border-gray-200 bg-white p-1 shadow-sm">
          <button
            id="firme-mode-name"
            type="button"
            onClick={() => switchMode('name')}
            className={`rounded-lg px-5 py-2 text-sm font-medium transition ${
              mode === 'name'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Denumire
          </button>
          <button
            id="firme-mode-cui"
            type="button"
            onClick={() => switchMode('cui')}
            className={`rounded-lg px-5 py-2 text-sm font-medium transition ${
              mode === 'cui'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            CUI
          </button>
        </div>
      </div>

      {/* Search form */}
      <form id="firme-search-form" onSubmit={handleSearch} className="mb-8 flex justify-center">
        <div className="flex w-full gap-2">
          <div ref={autocompleteContainerRef} className="relative flex-1">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input
              id="firme-search-input"
              key={mode}
              name={isCuiMode ? 'firme-cui' : 'firme-name'}
              autoComplete={isCuiMode ? 'off' : 'on'}
              type={isCuiMode ? 'number' : 'text'}
              value={query}
              onChange={e => {
                const nextQuery = e.target.value
                setQuery(nextQuery)
                if (!isCuiMode) {
                  setAutocompleteOpen(true)
                  scheduleAutocomplete(nextQuery)
                }
              }}
              onFocus={() => {
                if (!isCuiMode) setAutocompleteOpen(true)
              }}
              onKeyDown={handleAutocompleteKeyDown}
              placeholder={isCuiMode ? 'Ex: 2816464' : 'Ex: Dedeman, Kaufland, Dacia...'}
              className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-10 pr-4 text-sm shadow-sm transition focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              autoFocus
              min={isCuiMode ? 1 : undefined}
              aria-autocomplete={isCuiMode ? undefined : 'list'}
              aria-expanded={showAutocomplete}
              aria-controls={showAutocomplete ? 'firme-autocomplete-list' : undefined}
              aria-activedescendant={
                showAutocomplete && autocompleteActiveIndex >= 0
                  ? `firme-autocomplete-item-${autocompleteResults[autocompleteActiveIndex].cui}`
                  : undefined
              }
            />

            {showAutocomplete && (
              <div className="absolute left-0 right-0 top-full z-40 mt-1 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg">
                {autocompleteLoading ? (
                  <p className="px-4 py-3 text-sm text-gray-500">Se caută sugestii…</p>
                ) : autocompleteError ? (
                  <p className="px-4 py-3 text-sm text-amber-700">{autocompleteError}</p>
                ) : (
                  <ul id="firme-autocomplete-list" role="listbox" className="max-h-80 overflow-y-auto py-1">
                    {autocompleteResults.map((item, index) => (
                      <li key={`${item.cui}-${item.name}`}>
                        <button
                          id={`firme-autocomplete-item-${item.cui}`}
                          type="button"
                          role="option"
                          aria-selected={index === autocompleteActiveIndex}
                          onMouseDown={e => e.preventDefault()}
                          onMouseEnter={() => setAutocompleteActiveIndex(index)}
                          onClick={() => { void handleSelectAutocomplete(item) }}
                          className={`flex w-full items-center justify-between gap-2 px-4 py-2.5 text-left transition ${
                            index === autocompleteActiveIndex ? 'bg-indigo-50' : 'hover:bg-indigo-50'
                          }`}
                        >
                          <span className="truncate text-sm text-gray-800">{item.name}</span>
                          <span className="shrink-0 rounded-lg bg-indigo-50 px-2.5 py-1 font-mono text-xs font-semibold text-indigo-700">
                            CUI {item.cui}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
          <button
            id="firme-search-btn"
            type="submit"
            disabled={!canSubmit}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <svg className="h-4 w-4 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            ) : null}
            Caută
          </button>
        </div>
      </form>

      {error && (
        <div id="firme-error" className="mb-6 rounded-xl border border-red-100 bg-red-50 px-5 py-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {notFound && (
        <div id="firme-not-found" className="mb-6 rounded-xl border border-amber-100 bg-amber-50 px-5 py-4 text-sm text-amber-700">
          Nicio firmă găsită pentru această căutare.
        </div>
      )}

      {results.length > 0 && !company && (
        <div id="firme-results-list" className="mb-6 space-y-2">
          {results.map(item => (
            <button
              key={item.cui}
              type="button"
              onClick={() => handleSelectResult(item.cui)}
              className="flex w-full flex-col gap-1 rounded-2xl border border-gray-100 bg-white p-4 text-left shadow-sm transition hover:border-indigo-200 hover:shadow-md sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="font-medium text-gray-900">{item.name}</p>
                <p className="text-xs text-gray-500">
                  {[item.locality, item.county].filter(Boolean).join(', ')}
                  {item.registration_number ? ` · ${item.registration_number}` : ''}
                </p>
              </div>
              <span className="rounded-lg bg-indigo-50 px-3 py-1 font-mono text-xs font-semibold text-indigo-700">
                CUI {item.cui}
              </span>
            </button>
          ))}
        </div>
      )}

      {company && <div id="firme-result"><CompanyDetail company={company} /></div>}

      {!company && results.length === 0 && !error && !notFound && !loading && (
        <div className="flex flex-col items-center gap-3 py-16 text-center text-gray-400">
          <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-gray-300">
            <rect width="16" height="20" x="4" y="2" rx="2" />
            <path d="M9 22v-4h6v4" />
            <path d="M8 6h.01" /><path d="M16 6h.01" />
            <path d="M8 10h.01" /><path d="M16 10h.01" />
            <path d="M8 14h.01" /><path d="M16 14h.01" />
          </svg>
          <p className="text-sm">
            {isCuiMode
              ? 'Introdu un CUI numeric și apasă Caută'
              : 'Introdu cel puțin 3 caractere și apasă Caută'}
          </p>
        </div>
      )}
    </main>
  )
}
