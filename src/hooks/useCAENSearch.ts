import { useState, useEffect, useCallback, useRef } from 'react'
import type { CAENEntry } from '../types/caen'
import { searchCAEN } from '../services/caenApi'
import { isAbortError } from '../services/apiRequest'

const DEBOUNCE_MS = 300

interface SearchState {
  results: CAENEntry[]
  total: number
  loading: boolean
  error: string | null
}

export function useCAENSearch(query: string) {
  const trimmed = query.trim()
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

    searchCAEN(q, 50, 0, controller.signal)
      .then(data => {
        if (!controller.signal.aborted) {
          setState({ results: data.results, total: data.total, loading: false, error: null })
        }
      })
      .catch(err => {
        if (isAbortError(err)) return
        setState(s => ({ ...s, loading: false, error: 'A apărut o eroare. Încearcă din nou.' }))
      })
  }, [])

  useEffect(() => {
    if (!trimmed) {
      abortRef.current?.abort()
      return
    }

    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => run(trimmed), DEBOUNCE_MS)

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
      abortRef.current?.abort()
    }
  }, [query, run, trimmed])

  return trimmed ? state : { results: [], total: 0, loading: false, error: null }
}
