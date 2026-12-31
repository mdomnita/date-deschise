import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { CAENResultCard } from '../CAENResultCard'
import type { CAENEntry } from '../../types/caen'

const entry: CAENEntry = {
  cod_caen: '0111',
  denumire: 'Cultivarea cerealelor',
  sectiune_cod: 'A',
  sectiune: 'Agricultură',
  diviziune_cod: '01',
  diviziune: 'Culturi nepermanente',
  grupa_cod: '011',
  grupa: 'Cultivarea plantelor nepermanente',
}

describe('CAENResultCard', () => {
  it('renders the code and description', () => {
    render(<CAENResultCard entry={entry} />)

    expect(screen.getByText('0111')).toBeTruthy()
    expect(screen.getByRole('heading', { name: entry.denumire })).toBeTruthy()
  })

  it('passes the selected entry to the favorite handler', () => {
    const onToggleFavorite = vi.fn()
    render(<CAENResultCard entry={entry} onToggleFavorite={onToggleFavorite} />)

    fireEvent.click(screen.getByTitle(/favorite/))

    expect(onToggleFavorite).toHaveBeenCalledWith(entry)
  })
})
