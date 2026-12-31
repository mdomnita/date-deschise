import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CompanyMap } from '../CompanyMap'

const mapContent = vi.hoisted(() => ({ shouldThrow: false }))

vi.mock('../CompanyMapContent', () => ({
  CompanyMapContent: ({ latitude, longitude }: { latitude: number; longitude: number }) => {
    if (mapContent.shouldThrow) throw new Error('Map initialization failed')
    return <div>Map location: {latitude}, {longitude}</div>
  },
}))

afterEach(() => {
  mapContent.shouldThrow = false
})

describe('CompanyMap', () => {
  it('does not render a map for invalid coordinates', () => {
    render(<CompanyMap name="Example" address={null} latitude={91} longitude={24} />)

    expect(screen.getByRole('alert').textContent).toContain('nu permit afișarea hărții')
  })

  it('loads the map content when coordinates are available and updates changed coordinates', async () => {
    const { rerender } = render(<CompanyMap name="Example" address={null} latitude={45.9} longitude={24.9} />)

    expect(await screen.findByText('Map location: 45.9, 24.9')).toBeTruthy()

    rerender(<CompanyMap name="Example" address={null} latitude={46} longitude={25} />)

    expect(await screen.findByText('Map location: 46, 25')).toBeTruthy()
  })

  it('shows a retry state if map content fails to render', async () => {
    mapContent.shouldThrow = true
    render(<CompanyMap name="Example" address={null} latitude={45.9} longitude={24.9} />)

    expect(await screen.findByText('Harta companiei nu a putut fi afișată.')).toBeTruthy()

    mapContent.shouldThrow = false
    screen.getByRole('button', { name: 'Încearcă din nou' }).click()

    expect(await screen.findByText('Map location: 45.9, 24.9')).toBeTruthy()
  })
})
