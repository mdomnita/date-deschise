import { useState, useCallback } from 'react'
import type { CAENEntry } from '../types/caen'

const STORAGE_KEY = 'caen_favorites'

function load(): CAENEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function save(entries: CAENEntry[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
}

export function useCAENFavorites() {
  const [favorites, setFavorites] = useState<CAENEntry[]>(load)

  const isFavorite = useCallback(
    (cod: string) => favorites.some(e => e.cod_caen === cod),
    [favorites],
  )

  const toggleFavorite = useCallback((entry: CAENEntry) => {
    const next = favorites.some(e => e.cod_caen === entry.cod_caen)
      ? favorites.filter(e => e.cod_caen !== entry.cod_caen)
      : [entry, ...favorites]
    setFavorites(next)
    try {
      save(next)
    } catch {
      // Persistence is optional; the in-memory favorite still updates.
    }
  }, [favorites])

  return { favorites, isFavorite, toggleFavorite }
}
