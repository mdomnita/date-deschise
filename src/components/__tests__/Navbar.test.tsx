import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { Navbar } from '../Navbar'

describe('Navbar', () => {
  it('closes the mobile menu as soon as the route changes', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route path="*" element={<Navbar />} />
        </Routes>
      </MemoryRouter>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Deschide meniul' }))
    expect(screen.getByRole('button', { name: 'Închide meniul' }).getAttribute('aria-expanded')).toBe('true')
    fireEvent.click(document.querySelector<HTMLAnchorElement>('#navbar-mobile-links a[href="/caen"]')!)
    expect(screen.getByRole('button', { name: 'Deschide meniul' }).getAttribute('aria-expanded')).toBe('false')
    expect(document.getElementById('navbar-mobile-links')).toBeNull()
  })
})
