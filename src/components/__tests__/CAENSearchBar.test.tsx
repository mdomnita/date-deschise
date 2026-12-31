import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { CAENSearchBar } from '../CAENSearchBar'
import type { CAENSuggestionItem } from '../CAENSearchBar'

const suggestion = (code: string, label: string): CAENSuggestionItem => ({
  cod_caen: code,
  denumire: label,
  sectiune_cod: 'J',
  sectiune: 'Information',
  diviziune_cod: '62',
  diviziune: 'IT services',
  grupa_cod: '620',
  grupa: 'Programming',
  isFavorite: false,
})

describe('CAENSearchBar', () => {
  it('clears the active keyboard suggestion when suggestions change', () => {
    const first = suggestion('6201', 'First suggestion')
    const second = suggestion('6202', 'Second suggestion')
    const onSelectSuggestion = vi.fn()
    const { rerender } = render(
      <CAENSearchBar value="software" onChange={vi.fn()} suggestions={[first]} onSelectSuggestion={onSelectSuggestion} />,
    )
    const input = screen.getByRole('textbox')
    fireEvent.focus(input)
    fireEvent.keyDown(input, { key: 'ArrowDown' })
    expect(screen.getByRole('button', { name: /6201/ }).className).toContain('bg-blue-50')

    rerender(
      <CAENSearchBar value="software" onChange={vi.fn()} suggestions={[second]} onSelectSuggestion={onSelectSuggestion} />,
    )
    const updatedInput = screen.getByRole('textbox')
    expect(screen.getByRole('button', { name: /6202/ }).className).not.toContain('bg-blue-50')
    fireEvent.keyDown(updatedInput, { key: 'Enter' })
    expect(onSelectSuggestion).not.toHaveBeenCalled()

    fireEvent.keyDown(updatedInput, { key: 'ArrowDown' })
    fireEvent.keyDown(updatedInput, { key: 'Enter' })
    expect(onSelectSuggestion).toHaveBeenCalledWith(second)
  })
})
