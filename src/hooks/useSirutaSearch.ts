import { useState, useEffect, useCallback, useRef } from 'react'
import type { LocalitateEntry } from '../types/siruta'
import { searchLocalitati } from '../services/sirutaApi'
import { isAbortError } from '../services/apiRequest'

const DEBOUNCE_MS = 300

interface SearchState {
  results: LocalitateEntry[]
  total: number
  loading: boolean
  error: string | null
}

export function useSirutaSearch(query: string) {
  const [state, setState] = useState<SearchState>({
    results: [],
    total: 0,
    loading: false,
    error: null,
  })
  const abortRef = useRef<AbortController | null>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const run = useCallback((q: string) => {
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller
    setState(s => ({ ...s, loading: true, error: null }))
    searchLocalitati(q, 50, 0, controller.signal)
      .then(data => {
        if (!controller.signal.aborted) {
          setState({ results: data.results, total: data.total, loading: false, error: null })
        }
      })
      .catch(err => {
        if (isAbortError(err)) return
        setState(s => ({ ...s, loading: false, error: 'A apÄƒrut o eroare. ÃŽncearcÄƒ din nou.' }))
      })
  }, [])

  useEffect(() => {
    const trimmed = query.trim()

    function resetState() {
      abortRef.current?.abort()
      setState({ results: [], total: 0, loading: false, error: null })
    }

    if (trimmed.length < 2) {
      resetState()
      return
    }
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => run(trimmed), DEBOUNCE_MS)
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
      abortRef.current?.abort()
    }
  }, [query, run])

  return state
}
