import { useState, useCallback } from 'react'
import type { LocalitateEntry } from '../types/siruta'

const STORAGE_KEY = 'siruta_favorites'

function load(): LocalitateEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function save(entries: LocalitateEntry[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
}

export function useSirutaFavorites() {
  const [favorites, setFavorites] = useState<LocalitateEntry[]>(load)

  const isFavorite = useCallback(
    (cod: number) => favorites.some(e => e.cod_siruta === cod),
    [favorites],
  )

  const toggleFavorite = useCallback((entry: LocalitateEntry) => {
    const next = favorites.some(e => e.cod_siruta === entry.cod_siruta)
      ? favorites.filter(e => e.cod_siruta !== entry.cod_siruta)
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
